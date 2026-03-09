import { sendClaudeMessage, parseClaudeJSON } from './claude'
import {
  generateQuestionPrompt,
  generateValidationPrompt,
  QUESTION_GENERATION_SYSTEM_PROMPT,
  Question,
  QuestionGenerationParams,
} from './prompts'
import { createSupabaseAdmin } from '../supabase/client'
import crypto from 'crypto'

export interface GeneratedQuestionsResult {
  questions: Question[]
  cached: boolean
  tokensUsed: {
    input: number
    output: number
  }
}

/**
 * Generate exam questions using AI
 */
export async function generateQuestions(
  params: QuestionGenerationParams
): Promise<GeneratedQuestionsResult> {
  try {
    // Check cache first to save API costs
    const cachedQuestions = await getCachedQuestions(params)
    if (cachedQuestions.length >= params.count) {
      return {
        questions: cachedQuestions.slice(0, params.count),
        cached: true,
        tokensUsed: { input: 0, output: 0 },
      }
    }

    // Generate new questions
    const prompt = generateQuestionPrompt(params)
    const response = await sendClaudeMessage(
      [{ role: 'user', content: prompt }],
      {
        systemPrompt: QUESTION_GENERATION_SYSTEM_PROMPT,
        temperature: 0.8, // Some creativity but not too random
        maxTokens: 4096,
      }
    )

    // Parse the response
    const questions = parseClaudeJSON<Question[]>(response.content)

    // Validate questions
    const validatedQuestions = await validateQuestions(questions)

    // Cache the questions for future use
    await cacheQuestions(params, validatedQuestions)

    return {
      questions: validatedQuestions,
      cached: false,
      tokensUsed: response.usage,
    }
  } catch (error) {
    console.error('Question generation error:', error)
    throw new Error('Failed to generate questions. Please try again.')
  }
}

/**
 * Validate generated questions for quality
 */
async function validateQuestions(questions: Question[]): Promise<Question[]> {
  try {
    // Basic validation
    const validQuestions = questions.filter(q => {
      return (
        q.question &&
        q.options &&
        q.options.length === 4 &&
        q.correctAnswer &&
        ['A', 'B', 'C', 'D'].includes(q.correctAnswer) &&
        q.explanation &&
        q.topic &&
        q.difficulty
      )
    })

    if (validQuestions.length === 0) {
      throw new Error('No valid questions generated')
    }

    // AI validation for quality (optional, can be disabled to save costs)
    if (process.env.ENABLE_AI_VALIDATION === 'true') {
      const validationPrompt = generateValidationPrompt(validQuestions)
      const validationResponse = await sendClaudeMessage(
        [{ role: 'user', content: validationPrompt }],
        {
          systemPrompt: QUESTION_GENERATION_SYSTEM_PROMPT,
          temperature: 0.3, // More deterministic for validation
          maxTokens: 2048,
        }
      )

      const validation = parseClaudeJSON<{
        valid: boolean
        issues: Array<{ questionIndex: number; issue: string; severity: string }>
        recommendations: string[]
      }>(validationResponse.content)

      // Remove questions with critical issues
      const criticalIssues = validation.issues
        .filter(issue => issue.severity === 'critical')
        .map(issue => issue.questionIndex)

      return validQuestions.filter((_, index) => !criticalIssues.includes(index))
    }

    return validQuestions
  } catch (error) {
    console.error('Question validation error:', error)
    // Return questions anyway if validation fails
    return questions
  }
}

/**
 * Get cached questions from database
 */
async function getCachedQuestions(
  params: QuestionGenerationParams
): Promise<Question[]> {
  try {
    const supabase = createSupabaseAdmin()

    const { data, error } = await supabase
      .from('question_cache')
      .select('question_data, id')
      .eq('subject', params.subject)
      .eq('exam_board', params.examBoard)
      .eq('level', params.level)
      .eq('difficulty', params.difficulty)
      .limit(params.count * 2) // Get more than needed for variety

    if (error) throw error

    if (!data || data.length === 0) return []

    // Randomly select questions for variety
    const shuffled = data.sort(() => Math.random() - 0.5)
    const selected = shuffled.slice(0, params.count)

    // Update usage count
    const ids = selected.map(q => q.id)
    await supabase
      .from('question_cache')
      .update({ usage_count: supabase.rpc('increment', { row_id: ids }) })
      .in('id', ids)

    return selected.map(q => q.question_data as Question)
  } catch (error) {
    console.error('Cache retrieval error:', error)
    return []
  }
}

/**
 * Cache generated questions for future use
 */
async function cacheQuestions(
  params: QuestionGenerationParams,
  questions: Question[]
): Promise<void> {
  try {
    const supabase = createSupabaseAdmin()

    const cacheEntries = questions.map(question => {
      const questionHash = crypto
        .createHash('md5')
        .update(JSON.stringify(question))
        .digest('hex')

      return {
        subject: params.subject,
        exam_board: params.examBoard,
        level: params.level,
        topic: question.topic,
        difficulty: question.difficulty,
        question_hash: questionHash,
        question_data: question,
        usage_count: 1,
      }
    })

    // Insert, ignoring duplicates
    await supabase
      .from('question_cache')
      .upsert(cacheEntries, { onConflict: 'question_hash', ignoreDuplicates: true })
  } catch (error) {
    console.error('Cache storage error:', error)
    // Don't throw - caching failure shouldn't break question generation
  }
}

/**
 * Get question explanation using AI
 */
export async function explainQuestion(
  question: string,
  correctAnswer: string,
  studentLevel: string
): Promise<string> {
  try {
    const prompt = `Explain this exam question and its answer to a ${studentLevel} student in Nigeria.

Question: ${question}
Correct Answer: ${correctAnswer}

Provide a clear, step-by-step explanation that:
1. Explains why this answer is correct
2. Teaches the underlying concept
3. Uses simple language appropriate for the student's level
4. Includes Nigerian examples if relevant

Keep the explanation concise but thorough (2-3 paragraphs).`

    const response = await sendClaudeMessage(
      [{ role: 'user', content: prompt }],
      {
        systemPrompt: 'You are a patient, encouraging tutor for Nigerian students.',
        temperature: 0.7,
        maxTokens: 1024,
      }
    )

    return response.content
  } catch (error) {
    console.error('Explanation generation error:', error)
    return 'Unable to generate explanation at this time. Please try again.'
  }
}
