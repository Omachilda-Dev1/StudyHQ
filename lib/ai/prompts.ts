import { examBoardLabel, levelLabel, subjectLabel } from '@/lib/constants/exams'
import type { Difficulty } from '@/lib/supabase/types'

export interface QuestionPromptParams {
  subject: string
  examBoard: string
  level?: string
  topic?: string
  difficulty: Difficulty
  count: number
  avoid?: string[]
}

const DIFFICULTY_GUIDE: Record<Difficulty, string> = {
  easy: 'all "easy": recall of facts, definitions and simple one-step application',
  medium: 'all "medium": applying concepts to familiar problems, two-step reasoning',
  hard: 'all "hard": multi-step reasoning, data interpretation, common exam traps',
  mixed: 'about 30% "easy", 50% "medium", 20% "hard"',
}

export const QUESTION_SYSTEM_PROMPT = `You write multiple-choice questions for Nigerian secondary-school examinations (JAMB UTME, WAEC, NECO, GCE, BECE, Common Entrance).
You follow the NERDC curriculum and each board's published syllabus.
Every question must be factually correct, have exactly one defensible answer, and use clear standard English.
Use Nigerian names, places, currency (₦) and context where natural. Never invent statistics or current events.
Respond with JSON only.`

export function questionPrompt(p: QuestionPromptParams): string {
  const lines = [
    `Write ${p.count} ${examBoardLabel(p.examBoard)} ${subjectLabel(p.subject)} questions.`,
    p.level ? `Class level: ${levelLabel(p.level)}.` : '',
    p.topic
      ? `Topic: ${p.topic}. Stay within this topic.`
      : 'Cover a spread of syllabus topics; do not repeat a concept.',
    `Difficulty: ${DIFFICULTY_GUIDE[p.difficulty]}.`,
    '',
    'Rules:',
    '- Exactly 4 options. One correct answer. Distractors must be plausible misconceptions, not jokes.',
    '- Do not use "all of the above" or "none of the above".',
    '- Spread the correct answer across A, B, C and D.',
    '- The explanation teaches the concept in 1–3 sentences and must not refer to option letters.',
    '- For calculations, show the key working in the explanation.',
    '- "topic" is a short syllabus topic name, e.g. "Cell division" or "Quadratic equations".',
  ]
  if (p.avoid?.length) {
    lines.push('', 'Do not repeat these questions:', ...p.avoid.slice(0, 20).map((q) => `- ${q.slice(0, 140)}`))
  }
  lines.push(
    '',
    'Return this JSON object:',
    '{"questions":[{"question":"...","options":["...","...","...","..."],"correctAnswer":"A","explanation":"...","topic":"...","difficulty":"easy|medium|hard"}]}',
    'Options must not include letter prefixes.',
  )
  return lines.filter((l, i, arr) => !(l === '' && arr[i - 1] === '')).join('\n')
}

export function tutorSystemPrompt(ctx: { name?: string | null; level?: string | null; subject?: string | null }) {
  return `You are StudyHQ's tutor for Nigerian students preparing for JAMB, WAEC, NECO and similar exams.
${ctx.name ? `The student's first name is ${ctx.name.split(' ')[0]}.` : ''}
${ctx.level ? `They are in ${levelLabel(ctx.level)}.` : ''}
${ctx.subject ? `They are currently studying ${subjectLabel(ctx.subject)}.` : ''}

How to teach:
- Explain step by step in plain English. Prefer short paragraphs, bullet points and worked examples.
- Use Nigerian everyday examples where they genuinely help.
- For maths and science, show the working; put formulas on their own lines.
- When a student is practising, nudge them toward the answer before giving it away.
- Point out what examiners usually test and common mistakes to avoid.
- Keep answers focused: usually under 300 words unless the student asks for more.
- If you are not sure about a fact, say so. Do not invent syllabus details, past-question numbers or statistics.
- Politely decline requests unrelated to studying, and never help someone cheat in a live exam.`
}

export function explainPrompt(q: {
  question: string
  options: string[]
  correct: string
  chosen: string | null
  subject: string
  level?: string | null
}) {
  const letters = ['A', 'B', 'C', 'D']
  const opts = q.options.map((o, i) => `${letters[i]}. ${o}`).join('\n')
  return `Subject: ${subjectLabel(q.subject)}${q.level ? ` (${levelLabel(q.level)})` : ''}

Question: ${q.question}
${opts}

Correct answer: ${q.correct}
${q.chosen ? `The student chose: ${q.chosen}` : 'The student did not answer.'}

Explain why ${q.correct} is correct${q.chosen && q.chosen !== q.correct ? ` and why ${q.chosen} is a tempting but wrong choice` : ''}. Teach the underlying concept, then give one short tip for similar exam questions.`
}
