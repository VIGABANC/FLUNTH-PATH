import type { CefrLevel, Skill } from '@prisma/client'

export const PLACEMENT_TEST_SLUG = 'phase-2-placement-diagnostic'
export const PLACEMENT_VERSION = 1
export const PLACEMENT_ASSESSMENT_VERSION = 'phase2-placement-v1'

export type PlacementItem = {
  id: string
  skill: Extract<Skill, 'GRAMMAR' | 'VOCABULARY' | 'READING'>
  cefrLevel: CefrLevel
  itemType: 'multiple_choice'
  difficulty: number
  conceptTags: string[]
  question: string
  options: string[]
  correctAnswer: string
  acceptableAnswers: string[]
  explanation: string
  orderIndex: number
}

export const placementItems: PlacementItem[] = [
  {
    id: 'phase2-v1-grammar-a1-be-01',
    skill: 'GRAMMAR',
    cefrLevel: 'A1',
    itemType: 'multiple_choice',
    difficulty: 1,
    conceptTags: ['be-present', 'subject-verb-agreement'],
    question: 'Choose the correct sentence.',
    options: ['She am a student.', 'She is a student.', 'She are a student.', 'She be a student.'],
    correctAnswer: 'She is a student.',
    acceptableAnswers: ['She is a student.'],
    explanation: 'Use "is" with she, he, and it in the present simple of be.',
    orderIndex: 1,
  },
  {
    id: 'phase2-v1-vocab-a1-daily-01',
    skill: 'VOCABULARY',
    cefrLevel: 'A1',
    itemType: 'multiple_choice',
    difficulty: 1,
    conceptTags: ['daily-life', 'adjectives'],
    question: 'Which word means "not expensive"?',
    options: ['cheap', 'heavy', 'late', 'wide'],
    correctAnswer: 'cheap',
    acceptableAnswers: ['cheap'],
    explanation: '"Cheap" means something costs little money.',
    orderIndex: 2,
  },
  {
    id: 'phase2-v1-reading-a1-sign-01',
    skill: 'READING',
    cefrLevel: 'A1',
    itemType: 'multiple_choice',
    difficulty: 1.1,
    conceptTags: ['reading-for-detail', 'public-signs'],
    question: 'Sign: "Library closes at 6 p.m. on Fridays." When must you leave the library on Friday?',
    options: ['Before 6 p.m.', 'At 7 p.m.', 'Only in the morning', 'On Saturday'],
    correctAnswer: 'Before 6 p.m.',
    acceptableAnswers: ['Before 6 p.m.'],
    explanation: 'The sign gives the closing time for Friday.',
    orderIndex: 3,
  },
  {
    id: 'phase2-v1-grammar-a2-past-01',
    skill: 'GRAMMAR',
    cefrLevel: 'A2',
    itemType: 'multiple_choice',
    difficulty: 2,
    conceptTags: ['past-simple', 'irregular-verbs'],
    question: 'Complete the sentence: We ___ the train at eight o\'clock yesterday.',
    options: ['take', 'takes', 'took', 'taken'],
    correctAnswer: 'took',
    acceptableAnswers: ['took'],
    explanation: '"Yesterday" needs the past simple form "took".',
    orderIndex: 4,
  },
  {
    id: 'phase2-v1-vocab-a2-travel-01',
    skill: 'VOCABULARY',
    cefrLevel: 'A2',
    itemType: 'multiple_choice',
    difficulty: 2,
    conceptTags: ['travel', 'collocations'],
    question: 'Which phrase is most natural?',
    options: ['make a ticket', 'book a ticket', 'do a ticket', 'take a ticket online'],
    correctAnswer: 'book a ticket',
    acceptableAnswers: ['book a ticket'],
    explanation: 'The common collocation is "book a ticket".',
    orderIndex: 5,
  },
  {
    id: 'phase2-v1-reading-a2-email-01',
    skill: 'READING',
    cefrLevel: 'A2',
    itemType: 'multiple_choice',
    difficulty: 2.1,
    conceptTags: ['reading-for-purpose', 'emails'],
    question:
      'Email: "Can you send me the report before lunch? I need to discuss it at the 1 p.m. meeting." Why does the writer need the report?',
    options: ['To print it tomorrow', 'To discuss it in a meeting', 'To check the lunch menu', 'To cancel a meeting'],
    correctAnswer: 'To discuss it in a meeting',
    acceptableAnswers: ['To discuss it in a meeting'],
    explanation: 'The writer says the report is needed for the 1 p.m. meeting.',
    orderIndex: 6,
  },
  {
    id: 'phase2-v1-grammar-b1-conditionals-01',
    skill: 'GRAMMAR',
    cefrLevel: 'B1',
    itemType: 'multiple_choice',
    difficulty: 3,
    conceptTags: ['conditionals', 'advice'],
    question: 'Complete the sentence: If I ___ more time, I would join the course.',
    options: ['have', 'had', 'will have', 'am having'],
    correctAnswer: 'had',
    acceptableAnswers: ['had'],
    explanation: 'Second conditional uses past simple in the if-clause: "If I had..."',
    orderIndex: 7,
  },
  {
    id: 'phase2-v1-vocab-b1-work-01',
    skill: 'VOCABULARY',
    cefrLevel: 'B1',
    itemType: 'multiple_choice',
    difficulty: 3,
    conceptTags: ['work', 'word-choice'],
    question: 'Choose the best word: The manager asked us to ___ a solution by Monday.',
    options: ['come up with', 'look after', 'run out of', 'get away with'],
    correctAnswer: 'come up with',
    acceptableAnswers: ['come up with'],
    explanation: '"Come up with" means think of or produce an idea.',
    orderIndex: 8,
  },
  {
    id: 'phase2-v1-reading-b1-opinion-01',
    skill: 'READING',
    cefrLevel: 'B1',
    itemType: 'multiple_choice',
    difficulty: 3.1,
    conceptTags: ['main-idea', 'opinion'],
    question:
      'Text: "Remote work saves commuting time, but new employees may learn faster when they spend some days with colleagues." What is the writer\'s main view?',
    options: [
      'Remote work should never be used.',
      'Office work is always cheaper.',
      'A mix of remote and office work can be useful.',
      'New employees should work alone.',
    ],
    correctAnswer: 'A mix of remote and office work can be useful.',
    acceptableAnswers: ['A mix of remote and office work can be useful.'],
    explanation: 'The text gives one benefit of remote work and one benefit of office time.',
    orderIndex: 9,
  },
  {
    id: 'phase2-v1-grammar-b2-contrast-01',
    skill: 'GRAMMAR',
    cefrLevel: 'B2',
    itemType: 'multiple_choice',
    difficulty: 4,
    conceptTags: ['linking-devices', 'contrast'],
    question: 'Choose the best connector: ___ the instructions were clear, several users made the same mistake.',
    options: ['Although', 'Because', 'So that', 'Unless'],
    correctAnswer: 'Although',
    acceptableAnswers: ['Although'],
    explanation: '"Although" introduces a contrast between clear instructions and users making mistakes.',
    orderIndex: 10,
  },
  {
    id: 'phase2-v1-vocab-b2-academic-01',
    skill: 'VOCABULARY',
    cefrLevel: 'B2',
    itemType: 'multiple_choice',
    difficulty: 4,
    conceptTags: ['academic-vocabulary', 'precision'],
    question: 'Which word best completes the sentence? The study ___ a strong link between sleep and memory.',
    options: ['revealed', 'invited', 'borrowed', 'repaired'],
    correctAnswer: 'revealed',
    acceptableAnswers: ['revealed'],
    explanation: '"Revealed" means showed or made known.',
    orderIndex: 11,
  },
  {
    id: 'phase2-v1-reading-b2-inference-01',
    skill: 'READING',
    cefrLevel: 'B2',
    itemType: 'multiple_choice',
    difficulty: 4.1,
    conceptTags: ['inference', 'argument'],
    question:
      'Text: "The new bus route is popular in the morning, yet passenger numbers fall sharply after 7 p.m. The council is now reviewing the evening timetable." What can be inferred?',
    options: [
      'The council may change evening bus services.',
      'The morning route will close next week.',
      'No one uses the bus in the morning.',
      'The route is only for council workers.',
    ],
    correctAnswer: 'The council may change evening bus services.',
    acceptableAnswers: ['The council may change evening bus services.'],
    explanation: 'A review of the evening timetable suggests possible changes to evening services.',
    orderIndex: 12,
  },
]
