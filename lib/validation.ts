import { z } from 'zod'
import { ACADEMIC_LEVELS, EXAM_BOARDS, SUBJECTS } from '@/lib/constants/exams'

const values = <T extends readonly { value: string }[]>(items: T) =>
  items.map((i) => i.value) as [T[number]['value'], ...T[number]['value'][]]

export const subjectSchema = z.enum(values(SUBJECTS))
export const examBoardSchema = z.enum(values(EXAM_BOARDS))
export const levelSchema = z.enum(values(ACADEMIC_LEVELS))
export const difficultySchema = z.enum(['easy', 'medium', 'hard', 'mixed'])
export const sourceSchema = z.enum(['past', 'ai', 'mixed']).default('mixed')
export const yearSchema = z.number().int().min(1988).max(2030).optional()
export const answerLetterSchema = z.enum(['A', 'B', 'C', 'D'])

const topicSchema = z
  .string()
  .trim()
  .max(80, 'Keep the topic under 80 characters')
  .optional()
  .transform((v) => (v ? v : undefined))

export const createSessionSchema = z.object({
  subject: subjectSchema,
  examBoard: examBoardSchema,
  level: levelSchema.optional(),
  topic: topicSchema,
  difficulty: difficultySchema,
  count: z.number().int().min(5).max(50),
  mode: z.enum(['practice', 'exam']),
  source: sourceSchema,
  year: yearSchema,
})
export type CreateSessionInput = z.infer<typeof createSessionSchema>

export const answerSchema = z.object({
  position: z.number().int().min(0).max(59),
  answer: answerLetterSchema,
})

export const explainSchema = z.object({
  sessionId: z.string().uuid(),
  position: z.number().int().min(0).max(59),
})

export const tutorSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(4000),
      }),
    )
    .min(1)
    .max(30)
    .refine((m) => m[m.length - 1].role === 'user', 'The last message must come from the student'),
  subject: subjectSchema.optional(),
})

export const createRoomSchema = z.object({
  subject: subjectSchema,
  examBoard: examBoardSchema,
  topic: topicSchema,
  difficulty: difficultySchema,
  count: z.number().int().min(5).max(50),
  minutes: z.number().int().min(1).max(60),
  source: sourceSchema,
  year: yearSchema,
})

export const roomCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{6}$/, 'Room codes are 6 letters or numbers')

export const joinRoomSchema = z.object({ code: roomCodeSchema })

export const parentLinkSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{8}$/, 'Parent codes are 8 letters or numbers'),
})

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter your name').max(80),
  role: z.enum(['student', 'parent']),
  level: levelSchema.nullable(),
  examBoard: examBoardSchema.nullable(),
  subjects: z.array(subjectSchema).max(12),
})

export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name').max(100),
  email: z.string().trim().email('Enter a valid email').max(200),
  subject: z.string().trim().min(1, 'Add a subject').max(150),
  message: z.string().trim().min(10, 'Tell us a bit more (10+ characters)').max(5000),
  // Honeypot: real users never fill this hidden field.
  website: z.string().max(0).optional(),
})

/** Only allow same-origin relative redirects, e.g. `/practice`. */
export function safeNextPath(next: string | null | undefined, fallback = '/dashboard'): string {
  if (!next) return fallback
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback
  return next
}
