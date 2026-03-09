/**
 * Exam boards, levels, and subjects configuration for StudyHQ
 */

export const EXAM_BOARDS = [
  { value: 'jamb', label: 'JAMB UTME', description: 'Joint Admissions and Matriculation Board' },
  { value: 'waec', label: 'WAEC SSCE', description: 'West African Examinations Council' },
  { value: 'neco', label: 'NECO SSCE', description: 'National Examinations Council' },
  { value: 'gce', label: 'GCE', description: 'General Certificate Examination' },
  { value: 'bece', label: 'BECE', description: 'Basic Education Certificate Examination' },
  { value: 'common-entrance', label: 'Common Entrance', description: 'Federal Government Colleges' },
  { value: 'post-utme', label: 'Post-UTME', description: 'University Screening' },
  { value: 'ielts', label: 'IELTS', description: 'International English Language Testing System' },
  { value: 'toefl', label: 'TOEFL', description: 'Test of English as a Foreign Language' },
  { value: 'sat', label: 'SAT', description: 'Scholastic Assessment Test' },
  { value: 'gre', label: 'GRE', description: 'Graduate Record Examination' },
] as const

export const ACADEMIC_LEVELS = [
  // Primary
  { value: 'primary-1', label: 'Primary 1', category: 'primary' },
  { value: 'primary-2', label: 'Primary 2', category: 'primary' },
  { value: 'primary-3', label: 'Primary 3', category: 'primary' },
  { value: 'primary-4', label: 'Primary 4', category: 'primary' },
  { value: 'primary-5', label: 'Primary 5', category: 'primary' },
  { value: 'primary-6', label: 'Primary 6', category: 'primary' },
  
  // Junior Secondary
  { value: 'jss-1', label: 'JSS 1', category: 'junior-secondary' },
  { value: 'jss-2', label: 'JSS 2', category: 'junior-secondary' },
  { value: 'jss-3', label: 'JSS 3', category: 'junior-secondary' },
  
  // Senior Secondary
  { value: 'ss-1', label: 'SS 1', category: 'senior-secondary' },
  { value: 'ss-2', label: 'SS 2', category: 'senior-secondary' },
  { value: 'ss-3', label: 'SS 3', category: 'senior-secondary' },
  
  // University
  { value: 'university-1', label: 'University Year 1', category: 'university' },
  { value: 'university-2', label: 'University Year 2', category: 'university' },
  { value: 'university-3', label: 'University Year 3', category: 'university' },
  { value: 'university-4', label: 'University Year 4', category: 'university' },
  
  // Postgraduate
  { value: 'postgraduate', label: 'Postgraduate', category: 'postgraduate' },
] as const

export const SUBJECTS = {
  // Sciences
  sciences: [
    { value: 'biology', label: 'Biology' },
    { value: 'chemistry', label: 'Chemistry' },
    { value: 'physics', label: 'Physics' },
    { value: 'mathematics', label: 'Mathematics' },
    { value: 'further-mathematics', label: 'Further Mathematics' },
    { value: 'agricultural-science', label: 'Agricultural Science' },
    { value: 'computer-science', label: 'Computer Science' },
  ],
  
  // Arts & Humanities
  arts: [
    { value: 'english-language', label: 'English Language' },
    { value: 'literature-in-english', label: 'Literature in English' },
    { value: 'government', label: 'Government' },
    { value: 'history', label: 'History' },
    { value: 'christian-religious-studies', label: 'Christian Religious Studies' },
    { value: 'islamic-religious-studies', label: 'Islamic Religious Studies' },
    { value: 'civic-education', label: 'Civic Education' },
  ],
  
  // Social Sciences
  social: [
    { value: 'economics', label: 'Economics' },
    { value: 'geography', label: 'Geography' },
    { value: 'commerce', label: 'Commerce' },
    { value: 'accounting', label: 'Accounting' },
    { value: 'business-studies', label: 'Business Studies' },
  ],
  
  // Languages
  languages: [
    { value: 'yoruba', label: 'Yoruba' },
    { value: 'igbo', label: 'Igbo' },
    { value: 'hausa', label: 'Hausa' },
    { value: 'french', label: 'French' },
    { value: 'arabic', label: 'Arabic' },
  ],
  
  // Vocational
  vocational: [
    { value: 'technical-drawing', label: 'Technical Drawing' },
    { value: 'home-economics', label: 'Home Economics' },
    { value: 'food-and-nutrition', label: 'Food and Nutrition' },
    { value: 'visual-arts', label: 'Visual Arts' },
    { value: 'music', label: 'Music' },
  ],
  
  // Primary Subjects
  primary: [
    { value: 'english', label: 'English' },
    { value: 'mathematics', label: 'Mathematics' },
    { value: 'basic-science', label: 'Basic Science' },
    { value: 'social-studies', label: 'Social Studies' },
    { value: 'verbal-reasoning', label: 'Verbal Reasoning' },
    { value: 'quantitative-reasoning', label: 'Quantitative Reasoning' },
  ],
} as const

export const DIFFICULTY_LEVELS = [
  { value: 'easy', label: 'Easy', description: 'Basic recall and understanding' },
  { value: 'medium', label: 'Medium', description: 'Application and analysis' },
  { value: 'hard', label: 'Hard', description: 'Complex problem solving' },
  { value: 'mixed', label: 'Mixed', description: 'Balanced difficulty' },
] as const

export const QUESTION_COUNTS = [
  { value: 10, label: '10 Questions', duration: '10 mins' },
  { value: 20, label: '20 Questions', duration: '20 mins' },
  { value: 30, label: '30 Questions', duration: '30 mins' },
  { value: 40, label: '40 Questions', duration: '40 mins' },
  { value: 50, label: '50 Questions', duration: '50 mins' },
] as const

/**
 * Get subjects for a specific level
 */
export function getSubjectsForLevel(level: string): typeof SUBJECTS[keyof typeof SUBJECTS] {
  if (level.startsWith('primary')) {
    return SUBJECTS.primary
  }
  
  // For secondary and above, return all subjects
  return [
    ...SUBJECTS.sciences,
    ...SUBJECTS.arts,
    ...SUBJECTS.social,
    ...SUBJECTS.languages,
    ...SUBJECTS.vocational,
  ]
}

/**
 * Get exam boards for a specific level
 */
export function getExamBoardsForLevel(level: string) {
  if (level.startsWith('primary')) {
    return EXAM_BOARDS.filter(board => 
      ['common-entrance'].includes(board.value)
    )
  }
  
  if (level.startsWith('jss')) {
    return EXAM_BOARDS.filter(board => 
      ['bece'].includes(board.value)
    )
  }
  
  if (level.startsWith('ss')) {
    return EXAM_BOARDS.filter(board => 
      ['jamb', 'waec', 'neco', 'gce'].includes(board.value)
    )
  }
  
  if (level.startsWith('university')) {
    return EXAM_BOARDS.filter(board => 
      ['post-utme', 'ielts', 'toefl', 'gre'].includes(board.value)
    )
  }
  
  return EXAM_BOARDS
}

/**
 * Grade calculation
 */
export function calculateGrade(percentage: number): {
  grade: string
  description: string
  color: string
} {
  if (percentage >= 90) {
    return { grade: 'A+', description: 'Excellent', color: 'text-green-600' }
  } else if (percentage >= 80) {
    return { grade: 'A', description: 'Very Good', color: 'text-green-500' }
  } else if (percentage >= 70) {
    return { grade: 'B', description: 'Good', color: 'text-blue-500' }
  } else if (percentage >= 60) {
    return { grade: 'C', description: 'Credit', color: 'text-yellow-500' }
  } else if (percentage >= 50) {
    return { grade: 'D', description: 'Pass', color: 'text-orange-500' }
  } else if (percentage >= 40) {
    return { grade: 'E', description: 'Weak Pass', color: 'text-red-400' }
  } else {
    return { grade: 'F', description: 'Fail', color: 'text-red-600' }
  }
}
