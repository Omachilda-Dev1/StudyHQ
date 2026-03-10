import { NextRequest, NextResponse } from 'next/server'
import { generateQuestions } from '@/lib/ai/question-generator'
import { getSession } from '@/lib/supabase/server'
import { QuestionGenerationParams } from '@/lib/ai/prompts'
import { getShuffledQuestions } from '@/lib/ai/mock-questions'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/questions/generate
 * Generate exam questions using AI
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json()
    const { subject, level, examType, difficulty, count } = body

    console.log('Question generation request:', { subject, level, examType, difficulty, count })

    // Validate required fields
    if (!subject || !level || !difficulty || !count) {
      console.error('Missing required fields:', { subject, level, difficulty, count })
      return NextResponse.json(
        { error: 'Missing required fields: subject, level, difficulty, count' },
        { status: 400 }
      )
    }

    // Validate count
    if (count < 1 || count > 50) {
      return NextResponse.json(
        { error: 'Question count must be between 1 and 50' },
        { status: 400 }
      )
    }

    try {
      // Generate questions
      const params: QuestionGenerationParams = {
        subject,
        level,
        examBoard: level,
        topic: examType || 'General',
        difficulty,
        count,
      }

      console.log('Calling generateQuestions with params:', params)
      const result = await generateQuestions(params)
      console.log('Questions generated successfully:', result.questions.length)

      // Generate a test ID
      const testId = Math.random().toString(36).substr(2, 9)

      return NextResponse.json({
        success: true,
        testId,
        questions: result.questions,
        cached: result.cached,
        tokensUsed: result.tokensUsed,
      })
    } catch (aiError: any) {
      console.error('AI generation failed, using fallback questions:', aiError.message)
      
      // Fallback to shuffled mock questions if AI fails
      const mockQuestions = getShuffledQuestions(subject, count)
      const testId = Math.random().toString(36).substr(2, 9)
      
      return NextResponse.json({
        success: true,
        testId,
        questions: mockQuestions,
        cached: false,
        fallback: true,
        tokensUsed: { input: 0, output: 0 },
      })
    }
  } catch (error: any) {
    console.error('Question generation API error:', error)
    console.error('Error details:', error.message, error.stack)
    return NextResponse.json(
      { error: `Failed to generate questions: ${error.message || 'Unknown error'}` },
      { status: 500 }
    )
  }
}
