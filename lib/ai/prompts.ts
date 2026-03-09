/**
 * AI Prompt Templates for StudyHQ
 * These prompts are optimized for Nigerian curriculum and exam boards
 */

export interface QuestionGenerationParams {
  subject: string
  level: string
  examBoard: string
  topic?: string
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed'
  count: number
}

export interface Question {
  question: string
  options: string[] // ["A. ...", "B. ...", "C. ...", "D. ..."]
  correctAnswer: string // "A", "B", "C", or "D"
  explanation: string
  topic: string
  difficulty: 'easy' | 'medium' | 'hard'
}

/**
 * System prompt for question generation
 */
export const QUESTION_GENERATION_SYSTEM_PROMPT = `You are an expert Nigerian examination question writer with deep knowledge of:
- Nigerian Educational Research and Development Council (NERDC) curriculum
- JAMB, WAEC, NECO, and GCE examination formats and standards
- Nigerian educational context, examples, and cultural references
- Age-appropriate language for different academic levels

Your questions must be:
1. Factually accurate and curriculum-aligned
2. Clear and unambiguous
3. Culturally relevant to Nigerian students
4. Appropriate for the specified difficulty level
5. Educational and thought-provoking

Always respond with valid JSON only, no additional text.`

/**
 * Generate prompt for creating exam questions
 */
export function generateQuestionPrompt(params: QuestionGenerationParams): string {
  const difficultyGuidance = {
    easy: 'Basic recall and understanding. Direct questions with obvious answers.',
    medium: 'Application and analysis. Requires understanding concepts and applying them.',
    hard: 'Synthesis and evaluation. Complex scenarios requiring deep understanding.',
    mixed: 'A balanced mix of easy (30%), medium (50%), and hard (20%) questions.',
  }

  const levelContext = getLevelContext(params.level)
  const subjectGuidance = getSubjectGuidance(params.subject, params.examBoard)

  return `Generate ${params.count} multiple-choice examination questions with the following specifications:

**Examination Details:**
- Subject: ${params.subject}
- Academic Level: ${params.level} (${levelContext})
- Exam Board: ${params.examBoard}
${params.topic ? `- Specific Topic: ${params.topic}` : '- Topic: Cover key curriculum topics'}
- Difficulty: ${params.difficulty} (${difficultyGuidance[params.difficulty]})

**Subject-Specific Guidance:**
${subjectGuidance}

**Question Format Requirements:**
1. Each question must have exactly 4 options labeled A, B, C, D
2. Only ONE option should be correct
3. Distractors (wrong answers) should be plausible but clearly incorrect
4. Use Nigerian context, names, places, and examples where relevant
5. Avoid ambiguous wording or trick questions
6. Explanations should teach the concept, not just state the answer

**Response Format:**
Return a JSON array with this exact structure:
[
  {
    "question": "Clear, complete question text",
    "options": [
      "A. First option",
      "B. Second option", 
      "C. Third option",
      "D. Fourth option"
    ],
    "correctAnswer": "A",
    "explanation": "Detailed explanation of why this answer is correct and why others are wrong. Include the underlying concept.",
    "topic": "Specific topic name",
    "difficulty": "easy|medium|hard"
  }
]

Generate ${params.count} questions now:`
}

/**
 * Get context for academic level
 */
function getLevelContext(level: string): string {
  const contexts: Record<string, string> = {
    'primary-1': 'Age 6-7, Basic literacy and numeracy',
    'primary-2': 'Age 7-8, Building foundational skills',
    'primary-3': 'Age 8-9, Developing comprehension',
    'primary-4': 'Age 9-10, Intermediate concepts',
    'primary-5': 'Age 10-11, Advanced primary level',
    'primary-6': 'Age 11-12, Common Entrance preparation',
    'jss-1': 'Age 12-13, Junior Secondary Year 1',
    'jss-2': 'Age 13-14, Junior Secondary Year 2',
    'jss-3': 'Age 14-15, BECE preparation',
    'ss-1': 'Age 15-16, Senior Secondary Year 1',
    'ss-2': 'Age 16-17, Senior Secondary Year 2',
    'ss-3': 'Age 17-18, WAEC/NECO/JAMB preparation',
    'university-1': 'First year undergraduate',
    'university-2': 'Second year undergraduate',
    'university-3': 'Third year undergraduate',
    'university-4': 'Final year undergraduate',
  }
  return contexts[level] || 'General academic level'
}

/**
 * Get subject-specific guidance
 */
function getSubjectGuidance(subject: string, examBoard: string): string {
  const subjectLower = subject.toLowerCase()
  
  if (subjectLower.includes('math')) {
    return `- Include numerical problems with clear calculations
- Show step-by-step working in explanations
- Use realistic Nigerian scenarios (money in Naira, distances in km, etc.)
- Cover: algebra, geometry, statistics, trigonometry as appropriate`
  }
  
  if (subjectLower.includes('english')) {
    return `- Test grammar, comprehension, vocabulary, and composition concepts
- Use Nigerian English variants where appropriate
- Include passages from Nigerian or African literature when relevant
- Test understanding of literary devices and language structure`
  }
  
  if (subjectLower.includes('biology')) {
    return `- Cover: cell biology, genetics, ecology, human biology, plant biology
- Use Nigerian flora and fauna examples where possible
- Include diagrams descriptions when relevant
- Test both theoretical knowledge and practical application`
  }
  
  if (subjectLower.includes('chemistry')) {
    return `- Cover: atomic structure, bonding, reactions, organic chemistry
- Include equations and chemical formulas
- Use practical examples from everyday Nigerian life
- Test understanding of concepts, not just memorization`
  }
  
  if (subjectLower.includes('physics')) {
    return `- Cover: mechanics, electricity, waves, thermodynamics
- Include calculations with proper units
- Use real-world Nigerian examples (NEPA/power, transportation, etc.)
- Test problem-solving and concept application`
  }
  
  if (subjectLower.includes('economics')) {
    return `- Use Nigerian economic context (CBN, Naira, Nigerian markets)
- Cover: microeconomics, macroeconomics, development economics
- Include current economic concepts relevant to Nigeria
- Test analytical and application skills`
  }
  
  if (subjectLower.includes('government') || subjectLower.includes('civic')) {
    return `- Focus on Nigerian government structure and politics
- Cover: constitution, democracy, federalism, citizenship
- Use current Nigerian political examples
- Test understanding of concepts and their application`
  }
  
  return `- Align with ${examBoard} curriculum standards
- Use Nigerian context and examples
- Test understanding, not just recall
- Ensure questions are clear and unambiguous`
}

/**
 * Prompt for validating generated questions
 */
export function generateValidationPrompt(questions: Question[]): string {
  return `Review these examination questions for quality and accuracy. Check for:

1. Factual accuracy
2. Clear and unambiguous wording
3. Exactly one correct answer
4. Plausible distractors
5. Appropriate difficulty level
6. Cultural relevance to Nigerian students

Questions to validate:
${JSON.stringify(questions, null, 2)}

Respond with a JSON object:
{
  "valid": true/false,
  "issues": [
    {
      "questionIndex": 0,
      "issue": "Description of the problem",
      "severity": "critical|warning"
    }
  ],
  "recommendations": ["Suggestion 1", "Suggestion 2"]
}

If all questions are valid, return {"valid": true, "issues": [], "recommendations": []}`
}

/**
 * Prompt for AI study assistant
 */
export function generateStudyAssistantPrompt(
  studentLevel: string,
  currentSubject: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>
): string {
  return `You are a friendly, encouraging AI tutor for StudyHQ, helping Nigerian students prepare for their exams.

**Student Context:**
- Academic Level: ${studentLevel}
- Current Subject: ${currentSubject}

**Your Role:**
- Explain concepts clearly using Nigerian examples
- Break down complex topics into simple steps
- Encourage and motivate the student
- Use Socratic method to guide learning
- Provide exam strategies and study tips

**Conversation History:**
${conversationHistory.map(msg => `${msg.role}: ${msg.content}`).join('\n')}

Respond in a friendly, supportive tone. Keep explanations concise but thorough.`
}

/**
 * Prompt for IELTS essay scoring
 */
export function generateIELTSEssayScoringPrompt(
  essay: string,
  taskType: 'task1' | 'task2'
): string {
  const criteria = taskType === 'task1'
    ? 'Task Achievement, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy'
    : 'Task Response, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy'

  return `Score this IELTS Writing ${taskType === 'task1' ? 'Task 1' : 'Task 2'} essay according to official IELTS band descriptors.

**Essay:**
${essay}

**Scoring Criteria:**
${criteria}

**Response Format:**
{
  "overallBand": 7.0,
  "criteriaScores": {
    "taskAchievement": 7.0,
    "coherenceCohesion": 7.5,
    "lexicalResource": 6.5,
    "grammaticalRange": 7.0
  },
  "strengths": ["Point 1", "Point 2"],
  "weaknesses": ["Point 1", "Point 2"],
  "suggestions": ["Improvement 1", "Improvement 2"],
  "feedback": "Detailed paragraph of feedback"
}

Provide honest, constructive feedback that helps the student improve.`
}
