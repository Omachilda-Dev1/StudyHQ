/**
 * Exam boards, levels and subjects. Values are stable slugs stored in the
 * database; labels are for display only.
 */

export const EXAM_BOARDS = [
  { value: 'jamb', label: 'JAMB UTME', description: 'Joint Admissions and Matriculation Board' },
  { value: 'waec', label: 'WAEC SSCE', description: 'West African Senior School Certificate' },
  { value: 'neco', label: 'NECO SSCE', description: 'National Examinations Council' },
  { value: 'gce', label: 'GCE', description: 'General Certificate Examination' },
  { value: 'post-utme', label: 'Post-UTME', description: 'University screening tests' },
  { value: 'bece', label: 'BECE', description: 'Basic Education Certificate (JSS 3)' },
  { value: 'common-entrance', label: 'Common Entrance', description: 'Entry into secondary school' },
] as const

export type ExamBoard = (typeof EXAM_BOARDS)[number]['value']

export const ACADEMIC_LEVELS = [
  { value: 'primary-6', label: 'Primary 6' },
  { value: 'jss-1', label: 'JSS 1' },
  { value: 'jss-2', label: 'JSS 2' },
  { value: 'jss-3', label: 'JSS 3' },
  { value: 'ss-1', label: 'SS 1' },
  { value: 'ss-2', label: 'SS 2' },
  { value: 'ss-3', label: 'SS 3' },
  { value: 'post-secondary', label: 'Post-secondary' },
] as const

export type AcademicLevel = (typeof ACADEMIC_LEVELS)[number]['value']

export const SUBJECT_GROUPS = [
  {
    label: 'Core',
    subjects: [
      { value: 'english-language', label: 'English Language' },
      { value: 'mathematics', label: 'Mathematics' },
      { value: 'civic-education', label: 'Civic Education' },
    ],
  },
  {
    label: 'Sciences',
    subjects: [
      { value: 'biology', label: 'Biology' },
      { value: 'chemistry', label: 'Chemistry' },
      { value: 'physics', label: 'Physics' },
      { value: 'further-mathematics', label: 'Further Mathematics' },
      { value: 'agricultural-science', label: 'Agricultural Science' },
      { value: 'computer-studies', label: 'Computer Studies' },
      { value: 'geography', label: 'Geography' },
    ],
  },
  {
    label: 'Arts & Humanities',
    subjects: [
      { value: 'literature-in-english', label: 'Literature in English' },
      { value: 'government', label: 'Government' },
      { value: 'history', label: 'History' },
      { value: 'christian-religious-studies', label: 'Christian Religious Studies' },
      { value: 'islamic-studies', label: 'Islamic Studies' },
    ],
  },
  {
    label: 'Commercial',
    subjects: [
      { value: 'economics', label: 'Economics' },
      { value: 'commerce', label: 'Commerce' },
      { value: 'financial-accounting', label: 'Financial Accounting' },
    ],
  },
  {
    label: 'Junior & Primary',
    subjects: [
      { value: 'basic-science', label: 'Basic Science' },
      { value: 'social-studies', label: 'Social Studies' },
      { value: 'verbal-reasoning', label: 'Verbal Reasoning' },
      { value: 'quantitative-reasoning', label: 'Quantitative Reasoning' },
    ],
  },
] as const

type SubjectEntry = (typeof SUBJECT_GROUPS)[number]['subjects'][number]
export const SUBJECTS: readonly SubjectEntry[] = SUBJECT_GROUPS.flatMap((g): readonly SubjectEntry[] => g.subjects)
export type Subject = (typeof SUBJECTS)[number]['value']

export const DIFFICULTIES = [
  { value: 'easy', label: 'Easy', description: 'Recall and core definitions' },
  { value: 'medium', label: 'Medium', description: 'Apply concepts to familiar problems' },
  { value: 'hard', label: 'Hard', description: 'Multi-step reasoning, exam-level traps' },
  { value: 'mixed', label: 'Mixed', description: 'A realistic exam spread' },
] as const

export const QUESTION_SOURCES = [
  {
    value: 'past',
    label: 'Past questions',
    description: 'Real questions from previous papers, labelled with the exam and year.',
  },
  {
    value: 'mixed',
    label: 'Mixed',
    description: 'Half past questions, half fresh AI-written questions.',
  },
  {
    value: 'ai',
    label: 'AI practice',
    description: 'New syllabus-based questions, with explanations, at the difficulty you choose.',
  },
] as const

export type QuestionSourceChoice = (typeof QUESTION_SOURCES)[number]['value']

/** Exam years offered in the past-question year filter, newest first. */
export const PAST_QUESTION_YEARS = Array.from({ length: 2026 - 1990 + 1 }, (_, i) => 2026 - i)

export const QUESTION_COUNTS = [10, 20, 30, 40, 50] as const

/** Seconds allowed per question in exam mode (JAMB allows ~45–60s). */
export const SECONDS_PER_QUESTION = 60

export const MODES = [
  {
    value: 'practice',
    label: 'Practice',
    description: 'See the answer and explanation after every question. No clock.',
  },
  {
    value: 'exam',
    label: 'Timed exam',
    description: 'One minute per question, answers revealed at the end, auto-submits when time runs out.',
  },
] as const

const subjectLabels = new Map<string, string>(SUBJECTS.map((s) => [s.value, s.label]))
const boardLabels = new Map<string, string>(EXAM_BOARDS.map((b) => [b.value, b.label]))
const levelLabels = new Map<string, string>(ACADEMIC_LEVELS.map((l) => [l.value, l.label]))

function titleCase(slug: string) {
  return slug.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export const subjectLabel = (v: string) => subjectLabels.get(v) ?? titleCase(v)
export const examBoardLabel = (v: string) => boardLabels.get(v) ?? v.toUpperCase()
export const levelLabel = (v: string | null | undefined) => (v ? (levelLabels.get(v) ?? titleCase(v)) : '')

export const isSubject = (v: string): v is Subject => subjectLabels.has(v)
export const isExamBoard = (v: string): v is ExamBoard => boardLabels.has(v)
export const isLevel = (v: string): v is AcademicLevel => levelLabels.has(v)
