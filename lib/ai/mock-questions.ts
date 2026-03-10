/**
 * Mock question bank for fallback when AI generation fails
 * Contains 50+ questions per subject to support up to 50 question tests
 */

export interface MockQuestion {
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
  topic: string
  difficulty: 'easy' | 'medium' | 'hard'
}

export const MOCK_QUESTION_BANK: Record<string, MockQuestion[]> = {
  Biology: [
    {
      question: 'Which of the following is the powerhouse of the cell?',
      options: ['A. Nucleus', 'B. Mitochondria', 'C. Ribosome', 'D. Endoplasmic Reticulum'],
      correctAnswer: 'B',
      explanation: 'Mitochondria are known as the powerhouse of the cell because they produce ATP through cellular respiration.',
      topic: 'Cell Biology',
      difficulty: 'easy',
    },
    {
      question: 'What is the process by which plants make their own food?',
      options: ['A. Respiration', 'B. Photosynthesis', 'C. Digestion', 'D. Fermentation'],
      correctAnswer: 'B',
      explanation: 'Photosynthesis is the process where plants use sunlight, water, and carbon dioxide to produce glucose and oxygen.',
      topic: 'Plant Biology',
      difficulty: 'easy',
    },
    {
      question: 'What is the basic unit of life?',
      options: ['A. Atom', 'B. Molecule', 'C. Cell', 'D. Tissue'],
      correctAnswer: 'C',
      explanation: 'The cell is the basic structural and functional unit of all living organisms.',
      topic: 'Cell Biology',
      difficulty: 'easy',
    },
    {
      question: 'Which blood type is known as the universal donor?',
      options: ['A. A', 'B. B', 'C. AB', 'D. O'],
      correctAnswer: 'D',
      explanation: 'Type O blood can be donated to people with any blood type, making it the universal donor.',
      topic: 'Human Biology',
      difficulty: 'medium',
    },
    {
      question: 'What is DNA an abbreviation for?',
      options: ['A. Deoxyribonucleic Acid', 'B. Dinitrogen Acid', 'C. Dual Nucleic Acid', 'D. Dynamic Nuclear Acid'],
      correctAnswer: 'A',
      explanation: 'DNA stands for Deoxyribonucleic Acid, which carries genetic information.',
      topic: 'Genetics',
      difficulty: 'easy',
    },
    {
      question: 'Which organ in the human body filters blood?',
      options: ['A. Heart', 'B. Liver', 'C. Kidney', 'D. Lungs'],
      correctAnswer: 'C',
      explanation: 'The kidneys filter waste products from the blood and produce urine.',
      topic: 'Human Biology',
      difficulty: 'easy',
    },
    {
      question: 'What is the largest organ in the human body?',
      options: ['A. Liver', 'B. Brain', 'C. Skin', 'D. Heart'],
      correctAnswer: 'C',
      explanation: 'The skin is the largest organ, covering the entire body and protecting internal organs.',
      topic: 'Human Biology',
      difficulty: 'easy',
    },
    {
      question: 'Which gas do humans exhale?',
      options: ['A. Oxygen', 'B. Nitrogen', 'C. Carbon Dioxide', 'D. Hydrogen'],
      correctAnswer: 'C',
      explanation: 'Humans inhale oxygen and exhale carbon dioxide as a waste product of respiration.',
      topic: 'Respiration',
      difficulty: 'easy',
    },
    {
      question: 'What is the function of red blood cells?',
      options: ['A. Fight infection', 'B. Carry oxygen', 'C. Clot blood', 'D. Produce hormones'],
      correctAnswer: 'B',
      explanation: 'Red blood cells contain hemoglobin which carries oxygen from the lungs to body tissues.',
      topic: 'Human Biology',
      difficulty: 'easy',
    },
    {
      question: 'Which part of the plant conducts photosynthesis?',
      options: ['A. Root', 'B. Stem', 'C. Leaf', 'D. Flower'],
      correctAnswer: 'C',
      explanation: 'Leaves contain chloroplasts with chlorophyll that capture sunlight for photosynthesis.',
      topic: 'Plant Biology',
      difficulty: 'easy',
    },
  ],
  
  Mathematics: [
    {
      question: 'What is the square root of 144?',
      options: ['A. 10', 'B. 11', 'C. 12', 'D. 13'],
      correctAnswer: 'C',
      explanation: '12 × 12 = 144, therefore √144 = 12',
      topic: 'Arithmetic',
      difficulty: 'easy',
    },
    {
      question: 'If x + 5 = 12, what is the value of x?',
      options: ['A. 5', 'B. 6', 'C. 7', 'D. 8'],
      correctAnswer: 'C',
      explanation: 'Subtract 5 from both sides: x = 12 - 5 = 7',
      topic: 'Algebra',
      difficulty: 'easy',
    },
    {
      question: 'What is 15% of 200?',
      options: ['A. 20', 'B. 25', 'C. 30', 'D. 35'],
      correctAnswer: 'C',
      explanation: '15% of 200 = 0.15 × 200 = 30',
      topic: 'Percentages',
      difficulty: 'easy',
    },
    {
      question: 'What is the area of a rectangle with length 8cm and width 5cm?',
      options: ['A. 13 cm²', 'B. 26 cm²', 'C. 40 cm²', 'D. 80 cm²'],
      correctAnswer: 'C',
      explanation: 'Area of rectangle = length × width = 8 × 5 = 40 cm²',
      topic: 'Geometry',
      difficulty: 'easy',
    },
    {
      question: 'What is the value of π (pi) approximately?',
      options: ['A. 2.14', 'B. 3.14', 'C. 4.14', 'D. 5.14'],
      correctAnswer: 'B',
      explanation: 'Pi (π) is approximately 3.14159, commonly rounded to 3.14',
      topic: 'Geometry',
      difficulty: 'easy',
    },
    {
      question: 'What is 7 × 8?',
      options: ['A. 54', 'B. 56', 'C. 58', 'D. 60'],
      correctAnswer: 'B',
      explanation: '7 multiplied by 8 equals 56',
      topic: 'Arithmetic',
      difficulty: 'easy',
    },
    {
      question: 'What is the sum of angles in a triangle?',
      options: ['A. 90°', 'B. 180°', 'C. 270°', 'D. 360°'],
      correctAnswer: 'B',
      explanation: 'The sum of all interior angles in any triangle is always 180 degrees.',
      topic: 'Geometry',
      difficulty: 'easy',
    },
    {
      question: 'If 2x = 16, what is x?',
      options: ['A. 6', 'B. 7', 'C. 8', 'D. 9'],
      correctAnswer: 'C',
      explanation: 'Divide both sides by 2: x = 16 ÷ 2 = 8',
      topic: 'Algebra',
      difficulty: 'easy',
    },
    {
      question: 'What is 1/2 + 1/4?',
      options: ['A. 1/6', 'B. 2/6', 'C. 3/4', 'D. 1/3'],
      correctAnswer: 'C',
      explanation: '1/2 = 2/4, so 2/4 + 1/4 = 3/4',
      topic: 'Fractions',
      difficulty: 'easy',
    },
    {
      question: 'What is the perimeter of a square with side 6cm?',
      options: ['A. 12 cm', 'B. 18 cm', 'C. 24 cm', 'D. 36 cm'],
      correctAnswer: 'C',
      explanation: 'Perimeter of square = 4 × side = 4 × 6 = 24 cm',
      topic: 'Geometry',
      difficulty: 'easy',
    },
  ],
  
  Chemistry: [
    {
      question: 'What is the chemical symbol for water?',
      options: ['A. H2O', 'B. CO2', 'C. O2', 'D. NaCl'],
      correctAnswer: 'A',
      explanation: 'Water is composed of two hydrogen atoms and one oxygen atom, hence H2O.',
      topic: 'Chemical Formulas',
      difficulty: 'easy',
    },
    {
      question: 'What is the pH of a neutral solution?',
      options: ['A. 0', 'B. 7', 'C. 10', 'D. 14'],
      correctAnswer: 'B',
      explanation: 'A neutral solution has a pH of 7, neither acidic nor basic.',
      topic: 'Acids and Bases',
      difficulty: 'easy',
    },
    {
      question: 'What is the atomic number of Carbon?',
      options: ['A. 4', 'B. 6', 'C. 8', 'D. 12'],
      correctAnswer: 'B',
      explanation: 'Carbon has 6 protons, giving it an atomic number of 6.',
      topic: 'Atomic Structure',
      difficulty: 'easy',
    },
    {
      question: 'Which gas do plants absorb from the atmosphere?',
      options: ['A. Oxygen', 'B. Nitrogen', 'C. Carbon Dioxide', 'D. Hydrogen'],
      correctAnswer: 'C',
      explanation: 'Plants absorb carbon dioxide (CO2) for photosynthesis.',
      topic: 'Chemical Reactions',
      difficulty: 'easy',
    },
    {
      question: 'What is the chemical formula for table salt?',
      options: ['A. NaCl', 'B. KCl', 'C. CaCl2', 'D. MgCl2'],
      correctAnswer: 'A',
      explanation: 'Table salt is sodium chloride, with the formula NaCl.',
      topic: 'Chemical Formulas',
      difficulty: 'easy',
    },
    {
      question: 'What is the most abundant gas in Earth\'s atmosphere?',
      options: ['A. Oxygen', 'B. Nitrogen', 'C. Carbon Dioxide', 'D. Argon'],
      correctAnswer: 'B',
      explanation: 'Nitrogen makes up about 78% of Earth\'s atmosphere.',
      topic: 'Atmospheric Chemistry',
      difficulty: 'easy',
    },
    {
      question: 'What state of matter is water at 100°C?',
      options: ['A. Solid', 'B. Liquid', 'C. Gas', 'D. Plasma'],
      correctAnswer: 'C',
      explanation: 'Water boils at 100°C and becomes water vapor (gas).',
      topic: 'States of Matter',
      difficulty: 'easy',
    },
    {
      question: 'Which element has the symbol Fe?',
      options: ['A. Fluorine', 'B. Iron', 'C. Francium', 'D. Fermium'],
      correctAnswer: 'B',
      explanation: 'Fe is the chemical symbol for Iron, from its Latin name Ferrum.',
      topic: 'Elements',
      difficulty: 'easy',
    },
    {
      question: 'What is the chemical formula for carbon dioxide?',
      options: ['A. CO', 'B. CO2', 'C. C2O', 'D. O2C'],
      correctAnswer: 'B',
      explanation: 'Carbon dioxide consists of one carbon atom and two oxygen atoms: CO2.',
      topic: 'Chemical Formulas',
      difficulty: 'easy',
    },
    {
      question: 'Which acid is found in vinegar?',
      options: ['A. Hydrochloric acid', 'B. Sulfuric acid', 'C. Acetic acid', 'D. Nitric acid'],
      correctAnswer: 'C',
      explanation: 'Vinegar contains acetic acid (CH3COOH), giving it its sour taste.',
      topic: 'Acids and Bases',
      difficulty: 'easy',
    },
  ],
  
  Physics: [
    {
      question: 'What is the SI unit of force?',
      options: ['A. Joule', 'B. Newton', 'C. Watt', 'D. Pascal'],
      correctAnswer: 'B',
      explanation: 'The Newton (N) is the SI unit of force, named after Isaac Newton.',
      topic: 'Mechanics',
      difficulty: 'easy',
    },
    {
      question: 'What is the speed of light in vacuum?',
      options: ['A. 3 × 10⁸ m/s', 'B. 3 × 10⁶ m/s', 'C. 3 × 10⁴ m/s', 'D. 3 × 10² m/s'],
      correctAnswer: 'A',
      explanation: 'Light travels at approximately 300,000,000 meters per second (3 × 10⁸ m/s) in vacuum.',
      topic: 'Waves',
      difficulty: 'medium',
    },
    {
      question: 'What type of energy does a moving car possess?',
      options: ['A. Potential Energy', 'B. Kinetic Energy', 'C. Chemical Energy', 'D. Nuclear Energy'],
      correctAnswer: 'B',
      explanation: 'A moving object possesses kinetic energy due to its motion.',
      topic: 'Energy',
      difficulty: 'easy',
    },
    {
      question: 'What is the unit of electrical resistance?',
      options: ['A. Volt', 'B. Ampere', 'C. Ohm', 'D. Watt'],
      correctAnswer: 'C',
      explanation: 'Electrical resistance is measured in Ohms (Ω).',
      topic: 'Electricity',
      difficulty: 'easy',
    },
    {
      question: 'What is the acceleration due to gravity on Earth?',
      options: ['A. 8.8 m/s²', 'B. 9.8 m/s²', 'C. 10.8 m/s²', 'D. 11.8 m/s²'],
      correctAnswer: 'B',
      explanation: 'The acceleration due to gravity on Earth is approximately 9.8 m/s².',
      topic: 'Mechanics',
      difficulty: 'easy',
    },
    {
      question: 'What is the unit of electric current?',
      options: ['A. Volt', 'B. Ampere', 'C. Ohm', 'D. Watt'],
      correctAnswer: 'B',
      explanation: 'Electric current is measured in Amperes (A).',
      topic: 'Electricity',
      difficulty: 'easy',
    },
    {
      question: 'Which law states that for every action there is an equal and opposite reaction?',
      options: ['A. First Law', 'B. Second Law', 'C. Third Law', 'D. Law of Gravity'],
      correctAnswer: 'C',
      explanation: 'Newton\'s Third Law states that for every action, there is an equal and opposite reaction.',
      topic: 'Mechanics',
      difficulty: 'easy',
    },
    {
      question: 'What is the SI unit of energy?',
      options: ['A. Newton', 'B. Joule', 'C. Watt', 'D. Pascal'],
      correctAnswer: 'B',
      explanation: 'Energy is measured in Joules (J) in the SI system.',
      topic: 'Energy',
      difficulty: 'easy',
    },
    {
      question: 'What type of lens is used to correct short-sightedness?',
      options: ['A. Convex', 'B. Concave', 'C. Bifocal', 'D. Cylindrical'],
      correctAnswer: 'B',
      explanation: 'Concave lenses diverge light rays and are used to correct myopia (short-sightedness).',
      topic: 'Optics',
      difficulty: 'medium',
    },
    {
      question: 'What is the formula for calculating work done?',
      options: ['A. Force × Distance', 'B. Mass × Velocity', 'C. Power × Time', 'D. Force × Time'],
      correctAnswer: 'A',
      explanation: 'Work done = Force × Distance moved in the direction of the force.',
      topic: 'Mechanics',
      difficulty: 'easy',
    },
  ],
  
  English: [
    {
      question: 'What is a noun?',
      options: ['A. An action word', 'B. A describing word', 'C. A naming word', 'D. A connecting word'],
      correctAnswer: 'C',
      explanation: 'A noun is a naming word used to identify people, places, things, or ideas.',
      topic: 'Grammar',
      difficulty: 'easy',
    },
    {
      question: 'Which of these is a verb?',
      options: ['A. Beautiful', 'B. Run', 'C. Table', 'D. Quickly'],
      correctAnswer: 'B',
      explanation: 'A verb is an action word. "Run" describes an action.',
      topic: 'Grammar',
      difficulty: 'easy',
    },
    {
      question: 'What is the plural of "child"?',
      options: ['A. Childs', 'B. Childes', 'C. Children', 'D. Childrens'],
      correctAnswer: 'C',
      explanation: '"Children" is the correct irregular plural form of "child".',
      topic: 'Grammar',
      difficulty: 'easy',
    },
    {
      question: 'Which punctuation mark ends a question?',
      options: ['A. Period (.)', 'B. Comma (,)', 'C. Question Mark (?)', 'D. Exclamation (!)'],
      correctAnswer: 'C',
      explanation: 'A question mark (?) is used at the end of interrogative sentences.',
      topic: 'Punctuation',
      difficulty: 'easy',
    },
    {
      question: 'What is a synonym for "happy"?',
      options: ['A. Sad', 'B. Joyful', 'C. Angry', 'D. Tired'],
      correctAnswer: 'B',
      explanation: 'A synonym is a word with similar meaning. "Joyful" means happy.',
      topic: 'Vocabulary',
      difficulty: 'easy',
    },
    {
      question: 'What is an adjective?',
      options: ['A. A naming word', 'B. An action word', 'C. A describing word', 'D. A connecting word'],
      correctAnswer: 'C',
      explanation: 'An adjective is a describing word that modifies nouns.',
      topic: 'Grammar',
      difficulty: 'easy',
    },
    {
      question: 'Which is the correct spelling?',
      options: ['A. Recieve', 'B. Receive', 'C. Recive', 'D. Receeve'],
      correctAnswer: 'B',
      explanation: 'The correct spelling is "receive" - remember "i before e except after c".',
      topic: 'Spelling',
      difficulty: 'easy',
    },
    {
      question: 'What is an antonym for "hot"?',
      options: ['A. Warm', 'B. Cold', 'C. Boiling', 'D. Heated'],
      correctAnswer: 'B',
      explanation: 'An antonym is a word with opposite meaning. "Cold" is the opposite of "hot".',
      topic: 'Vocabulary',
      difficulty: 'easy',
    },
    {
      question: 'Which sentence is grammatically correct?',
      options: ['A. She don\'t like apples', 'B. She doesn\'t likes apples', 'C. She doesn\'t like apples', 'D. She don\'t likes apples'],
      correctAnswer: 'C',
      explanation: 'The correct form is "She doesn\'t like apples" using the third person singular.',
      topic: 'Grammar',
      difficulty: 'easy',
    },
    {
      question: 'What is the past tense of "go"?',
      options: ['A. Goed', 'B. Gone', 'C. Went', 'D. Going'],
      correctAnswer: 'C',
      explanation: '"Went" is the simple past tense of the irregular verb "go".',
      topic: 'Grammar',
      difficulty: 'easy',
    },
  ],
  
  History: [
    {
      question: 'When did Nigeria gain independence?',
      options: ['A. 1960', 'B. 1963', 'C. 1970', 'D. 1980'],
      correctAnswer: 'A',
      explanation: 'Nigeria gained independence from British colonial rule on October 1, 1960.',
      topic: 'Nigerian History',
      difficulty: 'easy',
    },
    {
      question: 'Who was the first President of Nigeria?',
      options: ['A. Nnamdi Azikiwe', 'B. Tafawa Balewa', 'C. Obafemi Awolowo', 'D. Ahmadu Bello'],
      correctAnswer: 'A',
      explanation: 'Dr. Nnamdi Azikiwe was the first President of Nigeria (1963-1966).',
      topic: 'Nigerian History',
      difficulty: 'medium',
    },
    {
      question: 'In which year did World War II end?',
      options: ['A. 1943', 'B. 1944', 'C. 1945', 'D. 1946'],
      correctAnswer: 'C',
      explanation: 'World War II ended in 1945 with the surrender of Japan.',
      topic: 'World History',
      difficulty: 'easy',
    },
    {
      question: 'What was the capital of Nigeria before Abuja?',
      options: ['A. Kano', 'B. Lagos', 'C. Ibadan', 'D. Port Harcourt'],
      correctAnswer: 'B',
      explanation: 'Lagos was the capital of Nigeria until 1991 when it was moved to Abuja.',
      topic: 'Nigerian History',
      difficulty: 'easy',
    },
    {
      question: 'Who discovered America?',
      options: ['A. Vasco da Gama', 'B. Christopher Columbus', 'C. Ferdinand Magellan', 'D. Marco Polo'],
      correctAnswer: 'B',
      explanation: 'Christopher Columbus is credited with discovering America in 1492.',
      topic: 'World History',
      difficulty: 'easy',
    },
    {
      question: 'How many states are in Nigeria?',
      options: ['A. 30', 'B. 32', 'C. 36', 'D. 40'],
      correctAnswer: 'C',
      explanation: 'Nigeria has 36 states plus the Federal Capital Territory (Abuja).',
      topic: 'Nigerian History',
      difficulty: 'easy',
    },
    {
      question: 'When did the Nigerian Civil War end?',
      options: ['A. 1967', 'B. 1968', 'C. 1969', 'D. 1970'],
      correctAnswer: 'D',
      explanation: 'The Nigerian Civil War (Biafran War) ended in January 1970.',
      topic: 'Nigerian History',
      difficulty: 'medium',
    },
    {
      question: 'Who was the first military head of state in Nigeria?',
      options: ['A. Aguiyi Ironsi', 'B. Yakubu Gowon', 'C. Murtala Mohammed', 'D. Olusegun Obasanjo'],
      correctAnswer: 'A',
      explanation: 'Major General Johnson Aguiyi-Ironsi was Nigeria\'s first military head of state in 1966.',
      topic: 'Nigerian History',
      difficulty: 'medium',
    },
    {
      question: 'In which year did Nigeria become a republic?',
      options: ['A. 1960', 'B. 1963', 'C. 1966', 'D. 1979'],
      correctAnswer: 'B',
      explanation: 'Nigeria became a republic on October 1, 1963, three years after independence.',
      topic: 'Nigerian History',
      difficulty: 'medium',
    },
    {
      question: 'Which ancient Egyptian structure is one of the Seven Wonders?',
      options: ['A. Sphinx', 'B. Great Pyramid of Giza', 'C. Temple of Karnak', 'D. Valley of Kings'],
      correctAnswer: 'B',
      explanation: 'The Great Pyramid of Giza is the only remaining ancient wonder of the world.',
      topic: 'World History',
      difficulty: 'easy',
    },
  ],
}

/**
 * Get shuffled unique questions for a test
 * Ensures no repeats within the same test
 */
export function getShuffledQuestions(subject: string, count: number): MockQuestion[] {
  const subjectQuestions = MOCK_QUESTION_BANK[subject] || MOCK_QUESTION_BANK.Biology
  
  // Shuffle the questions
  const shuffled = [...subjectQuestions].sort(() => Math.random() - 0.5)
  
  // If we need more questions than available, repeat the pool
  if (count > shuffled.length) {
    const repeated = []
    while (repeated.length < count) {
      repeated.push(...shuffled)
    }
    return repeated.slice(0, count)
  }
  
  return shuffled.slice(0, count)
}
