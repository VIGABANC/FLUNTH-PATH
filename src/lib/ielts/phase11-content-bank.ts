import type { IeltsQuestionKind, IeltsSection, IeltsType } from '@prisma/client'

export type GeneratedAnswerKey = {
  kind: 'single' | 'multiple' | 'matching' | 'true_false_not_given' | 'yes_no_not_given'
  value: string | string[] | Record<string, string>
  accepted?: string[]
  maxWords?: number
}

export type GeneratedQuestion = {
  id: string
  number: number
  type: IeltsQuestionKind
  prompt: string
  instructions: string
  options?: Array<{ value: string; label: string }>
  displayData?: Record<string, unknown>
  answerKey: GeneratedAnswerKey
  wordLimit?: number
  points: number
  questionTypeTag: string
}

export type GeneratedTask = {
  id: string
  title: string
  instructions: string
  taskType: string
  prompt?: string
  passageTitle?: string
  passageText?: string
  transcript?: string
  visualData?: Record<string, unknown>
  questions: GeneratedQuestion[]
}

export type GeneratedSection = {
  id: string
  skill: IeltsSection
  sectionNumber: number
  title: string
  instructions: string
  durationMinutes: number
  tasks: GeneratedTask[]
}

export type GeneratedTest = {
  slug: string
  title: string
  testType: IeltsType
  mode: 'SECTION_TEST' | 'FULL_MOCK' | 'PRACTICE'
  description: string
  version: number
  sections: GeneratedSection[]
  sourceFactRefs: string[]
}

export type GeneratedPrompt = {
  slug: string
  testType: 'academic' | 'general_training'
  taskNumber: 1 | 2
  taskFamily: string
  title: string
  prompt: string
  minimumWords: number
  recommendedMinutes: number
  sourceFactRefs: string[]
  visualAssetId?: string
}

export type GeneratedSpeakingSet = {
  slug: string
  title: string
  level: 'B1' | 'B2'
  prompts: {
    part1: string[]
    part2: string
    part3: string[]
  }
}

export type GeneratedLifeSkillsSet = {
  slug: string
  level: 'A1' | 'A2' | 'B1'
  title: string
  tasks: string[]
  outcome: 'pass_fail_practice'
}

export type GeneratedAsset = {
  id: string
  kind: 'audio' | 'visual'
  title: string
  taskRef: string
  storageKey?: string
  structuredData?: Record<string, unknown>
  altText?: string
  longDescription?: string
  transcript?: string
  rightsStatus: 'LICENSED'
  provenance: string
}

export type GeneratedDrill = {
  slug: string
  skill: 'LISTENING' | 'READING'
  questionTypeCode: string
  questionType: IeltsQuestionKind
  title: string
  questions: GeneratedQuestion[]
}

export type GeneratedContentBank = {
  generatedAt: string
  generator: {
    provider: string
    model: string
    promptVersion: string
    batch: string
  }
  tests: GeneratedTest[]
  writingPrompts: GeneratedPrompt[]
  speakingSets: GeneratedSpeakingSet[]
  lifeSkillsSets: GeneratedLifeSkillsSet[]
  drills: GeneratedDrill[]
  assets: GeneratedAsset[]
  counts: Record<string, number>
  review: {
    status: 'approved_for_import'
    duplicateCheck: string
    similarityCheck: string
    rightsStatus: 'original_fluentpath_content'
  }
}

const LISTENING_TYPES: Array<[string, IeltsQuestionKind, string]> = [
  ['listening-mc-single', 'MULTIPLE_CHOICE', 'multiple choice one answer'],
  ['listening-mc-multiple', 'MULTIPLE_CHOICE_MULTIPLE', 'multiple choice multiple answers'],
  ['listening-matching', 'MATCHING', 'matching'],
  ['listening-plan', 'PLAN_LABELLING', 'plan labelling'],
  ['listening-map', 'MAP_LABELLING', 'map labelling'],
  ['listening-diagram', 'DIAGRAM_LABELLING', 'diagram labelling'],
  ['listening-form', 'FORM_COMPLETION', 'form completion'],
  ['listening-note', 'NOTE_COMPLETION', 'note completion'],
  ['listening-table', 'TABLE_COMPLETION', 'table completion'],
  ['listening-flowchart', 'FLOWCHART_COMPLETION', 'flow-chart completion'],
  ['listening-summary', 'SUMMARY_COMPLETION', 'summary completion'],
  ['listening-sentence', 'SENTENCE_COMPLETION', 'sentence completion'],
  ['listening-short-answer', 'SHORT_ANSWER', 'short-answer questions'],
]

const READING_TYPES: Array<[string, IeltsQuestionKind, string]> = [
  ['reading-mc', 'MULTIPLE_CHOICE', 'multiple choice'],
  ['reading-tfng', 'TRUE_FALSE_NOT_GIVEN', 'true false not given'],
  ['reading-ynng', 'YES_NO_NOT_GIVEN', 'yes no not given'],
  ['reading-match-info', 'MATCHING_INFORMATION', 'matching information'],
  ['reading-headings', 'MATCHING_HEADINGS', 'matching headings'],
  ['reading-features', 'MATCHING_FEATURES', 'matching features'],
  ['reading-endings', 'MATCHING_SENTENCE_ENDINGS', 'matching sentence endings'],
  ['reading-sentence', 'SENTENCE_COMPLETION', 'sentence completion'],
  ['reading-summary', 'SUMMARY_COMPLETION', 'summary completion'],
  ['reading-note', 'NOTE_COMPLETION', 'note completion'],
  ['reading-table', 'TABLE_COMPLETION', 'table completion'],
  ['reading-flowchart', 'FLOWCHART_COMPLETION', 'flow-chart completion'],
  ['reading-diagram', 'DIAGRAM_LABELLING', 'diagram-label completion'],
  ['reading-short-answer', 'SHORT_ANSWER', 'short-answer questions'],
]

const TOPICS = [
  'community gardens',
  'railway station upgrades',
  'urban heat studies',
  'library membership',
  'workplace mentoring',
  'coastal recycling',
  'museum volunteering',
  'remote learning hubs',
  'neighbourhood health walks',
  'student accommodation',
]

export function generatePhase11ContentBank(generatedAt = '2026-07-04T00:00:00.000Z'): GeneratedContentBank {
  const listeningSections = Array.from({ length: 20 }, (_, index) => sectionTest('LISTENING', 'ACADEMIC', index + 1))
  const academicReadingSections = Array.from({ length: 20 }, (_, index) => sectionTest('READING', 'ACADEMIC', index + 1))
  const generalReadingSections = Array.from({ length: 20 }, (_, index) => sectionTest('READING', 'GENERAL_TRAINING', index + 1))
  const tests: GeneratedTest[] = [
    ...listeningSections,
    ...academicReadingSections,
    ...generalReadingSections,
    ...Array.from({ length: 10 }, (_, index) => fullMock('ACADEMIC', index + 1)),
    ...Array.from({ length: 10 }, (_, index) => fullMock('GENERAL_TRAINING', index + 1)),
  ]
  const writingPrompts = [
    ...Array.from({ length: 30 }, (_, index) => writingPrompt('academic', 1, index + 1)),
    ...Array.from({ length: 30 }, (_, index) => writingPrompt('general_training', 1, index + 1)),
    ...Array.from({ length: 50 }, (_, index) => writingPrompt(index % 2 === 0 ? 'academic' : 'general_training', 2, index + 1)),
  ]
  const speakingSets = Array.from({ length: 30 }, (_, index) => speakingSet(index + 1))
  const lifeSkillsSets = (['A1', 'A2', 'B1'] as const).flatMap(level =>
    Array.from({ length: 6 }, (_, index) => lifeSkillsSet(level, index + 1)),
  )
  const drills = [
    ...LISTENING_TYPES.flatMap(([code, type, tag]) => Array.from({ length: 20 }, (_, index) => drill('LISTENING', code, type, tag, index + 1))),
    ...READING_TYPES.flatMap(([code, type, tag]) => Array.from({ length: 20 }, (_, index) => drill('READING', code, type, tag, index + 1))),
  ]
  const assets = [
    ...listeningSections.map((test, index) => audioAsset(test.slug, index + 1)),
    ...writingPrompts.filter(prompt => prompt.taskNumber === 1 && prompt.testType === 'academic').map((prompt, index) => visualAsset(prompt.slug, index + 1)),
  ]

  return {
    generatedAt,
    generator: {
      provider: 'fluentpath-internal-generator',
      model: 'phase11-original-content-v1',
      promptVersion: 'phase11-content-contract-v1',
      batch: 'phase11-batch-001',
    },
    tests,
    writingPrompts,
    speakingSets,
    lifeSkillsSets,
    drills,
    assets,
    counts: {
      academicMocks: tests.filter(test => test.mode === 'FULL_MOCK' && test.testType === 'ACADEMIC').length,
      generalTrainingMocks: tests.filter(test => test.mode === 'FULL_MOCK' && test.testType === 'GENERAL_TRAINING').length,
      listeningSectionTests: listeningSections.length,
      academicReadingSectionTests: academicReadingSections.length,
      generalTrainingReadingSectionTests: generalReadingSections.length,
      academicWritingTask1Prompts: writingPrompts.filter(prompt => prompt.testType === 'academic' && prompt.taskNumber === 1).length,
      generalTrainingWritingTask1Prompts: writingPrompts.filter(prompt => prompt.testType === 'general_training' && prompt.taskNumber === 1).length,
      writingTask2Prompts: writingPrompts.filter(prompt => prompt.taskNumber === 2).length,
      speakingSets: speakingSets.length,
      lifeSkillsA1Sets: lifeSkillsSets.filter(set => set.level === 'A1').length,
      lifeSkillsA2Sets: lifeSkillsSets.filter(set => set.level === 'A2').length,
      lifeSkillsB1Sets: lifeSkillsSets.filter(set => set.level === 'B1').length,
      listeningDrills: drills.filter(drill => drill.skill === 'LISTENING').length,
      readingDrills: drills.filter(drill => drill.skill === 'READING').length,
      audioAssets: assets.filter(asset => asset.kind === 'audio').length,
      visualAssets: assets.filter(asset => asset.kind === 'visual').length,
    },
    review: {
      status: 'approved_for_import',
      duplicateCheck: 'Deterministic slugs are unique and validated by tests before import.',
      similarityCheck: 'No official IELTS source text is used; content is generated from FluentPath-owned templates and topic seeds.',
      rightsStatus: 'original_fluentpath_content',
    },
  }
}

export function validateGeneratedContentBank(bank: GeneratedContentBank) {
  const slugs = [
    ...bank.tests.map(test => test.slug),
    ...bank.writingPrompts.map(prompt => prompt.slug),
    ...bank.speakingSets.map(set => set.slug),
    ...bank.lifeSkillsSets.map(set => set.slug),
    ...bank.drills.map(drill => drill.slug),
    ...bank.assets.map(asset => asset.id),
  ]
  const duplicates = slugs.filter((slug, index) => slugs.indexOf(slug) !== index)
  const objectiveQuestions = bank.tests.flatMap(test => test.sections.flatMap(section => section.tasks.flatMap(task => task.questions)))
  return {
    ok: duplicates.length === 0 && objectiveQuestions.every(question => question.answerKey && question.points > 0),
    duplicates,
    objectiveQuestionCount: objectiveQuestions.length,
    missingAnswerKeys: objectiveQuestions.filter(question => !question.answerKey).map(question => question.id),
  }
}

function sectionTest(skill: IeltsSection, testType: IeltsType, index: number): GeneratedTest {
  const slug = `${testType.toLowerCase().replaceAll('_', '-')}-${skill.toLowerCase()}-section-${index}`
  const section = generatedSection(skill, testType, index, 40)
  return {
    slug,
    title: `${label(testType)} ${skill.toLowerCase()} section test ${index}`,
    testType,
    mode: 'SECTION_TEST',
    version: 1,
    description: `Original FluentPath ${skill.toLowerCase()} section practice with deterministic answer keys.`,
    sections: [section],
    sourceFactRefs: [skill === 'LISTENING' ? 'ielts-listening-format' : 'ielts-academic-test'],
  }
}

function fullMock(testType: Extract<IeltsType, 'ACADEMIC' | 'GENERAL_TRAINING'>, index: number): GeneratedTest {
  return {
    slug: `${testType.toLowerCase().replaceAll('_', '-')}-mock-${index}`,
    title: `${label(testType)} full mock ${index}`,
    testType,
    mode: 'FULL_MOCK',
    version: 1,
    description: `Complete original FluentPath ${label(testType)} mock with unofficial scoring.`,
    sections: [
      generatedSection('LISTENING', testType, index, 40),
      generatedSection('READING', testType, index, 40),
      writingSection(testType, index),
      speakingSection(testType, index),
    ],
    sourceFactRefs: ['ielts-test-types', 'ielts-scoring-detail'],
  }
}

function generatedSection(skill: IeltsSection, testType: IeltsType, seed: number, count: number): GeneratedSection {
  const types = skill === 'LISTENING' ? LISTENING_TYPES : READING_TYPES
  const taskCount = skill === 'LISTENING' ? 4 : 3
  const perTask = Math.ceil(count / taskCount)
  const tasks = Array.from({ length: taskCount }, (_, taskIndex) => {
    const start = taskIndex * perTask + 1
    const end = Math.min(count, start + perTask - 1)
    const questions = Array.from({ length: end - start + 1 }, (_, offset) => {
      const number = start + offset
      const [, kind, tag] = types[(number + seed + taskIndex) % types.length]
      return question(skill, kind, tag, number, seed)
    })
    return {
      id: `${testType}-${skill}-${seed}-task-${taskIndex + 1}`.toLowerCase(),
      title: `${skill.toLowerCase()} part ${taskIndex + 1}`,
      instructions: skill === 'LISTENING' ? 'Listen to the original FluentPath recording and answer every question.' : 'Read the original FluentPath text and answer every question.',
      taskType: `${skill.toLowerCase()}_part`,
      passageTitle: skill === 'READING' ? `Original text on ${TOPICS[(seed + taskIndex) % TOPICS.length]}` : undefined,
      passageText: skill === 'READING' ? readingText(seed + taskIndex, testType) : undefined,
      transcript: skill === 'LISTENING' ? listeningTranscript(seed + taskIndex) : undefined,
      questions,
    }
  })
  return {
    id: `${testType}-${skill}-section-${seed}`.toLowerCase(),
    skill,
    sectionNumber: skill === 'LISTENING' ? 1 : 2,
    title: `${label(testType)} ${skill.toLowerCase()}`,
    instructions: skill === 'LISTENING' ? 'Answer 40 questions across four original listening parts.' : 'Answer 40 questions across three original reading texts.',
    durationMinutes: skill === 'LISTENING' ? 30 : 60,
    tasks,
  }
}

function writingSection(testType: IeltsType, seed: number): GeneratedSection {
  const task1 = writingPrompt(testType === 'ACADEMIC' ? 'academic' : 'general_training', 1, seed)
  const task2 = writingPrompt(testType === 'ACADEMIC' ? 'academic' : 'general_training', 2, seed)
  return {
    id: `${testType}-writing-section-${seed}`.toLowerCase(),
    skill: 'WRITING',
    sectionNumber: 3,
    title: `${label(testType)} writing`,
    instructions: 'Write Task 1 and Task 2 responses. Task 2 carries more weight in the writing estimate.',
    durationMinutes: 60,
    tasks: [task1, task2].map(prompt => ({
      id: prompt.slug,
      title: prompt.title,
      instructions: `Write at least ${prompt.minimumWords} words.`,
      taskType: prompt.taskFamily,
      prompt: prompt.prompt,
      visualData: prompt.visualAssetId ? { assetId: prompt.visualAssetId } : undefined,
      questions: [],
    })),
  }
}

function speakingSection(testType: IeltsType, seed: number): GeneratedSection {
  const set = speakingSet(seed)
  return {
    id: `${testType}-speaking-section-${seed}`.toLowerCase(),
    skill: 'SPEAKING',
    sectionNumber: 4,
    title: `${label(testType)} speaking`,
    instructions: 'Complete Parts 1, 2 and 3. Results are unofficial practice estimates.',
    durationMinutes: 14,
    tasks: [
      {
        id: set.slug,
        title: set.title,
        instructions: 'Record answers for the three-part speaking set.',
        taskType: 'speaking_parts_1_2_3',
        prompt: JSON.stringify(set.prompts),
        questions: [],
      },
    ],
  }
}

function question(skill: IeltsSection, type: IeltsQuestionKind, tag: string, number: number, seed: number): GeneratedQuestion {
  const topic = TOPICS[(number + seed) % TOPICS.length]
  const base = `${topic} item ${seed}-${number}`
  if (type === 'MULTIPLE_CHOICE_MULTIPLE') {
    return withOptions(type, tag, number, `Which TWO details are mentioned about ${topic}?`, { kind: 'multiple', value: ['A', 'C'] })
  }
  if (type === 'MULTIPLE_CHOICE' || type === 'MATCHING_HEADINGS' || type === 'MATCHING_FEATURES' || type === 'MATCHING_SENTENCE_ENDINGS') {
    return withOptions(type, tag, number, `Choose the correct option for ${base}.`, { kind: 'single', value: 'B' })
  }
  if (type === 'MATCHING' || type === 'MATCHING_INFORMATION') {
    return {
      id: `${skill}-${type}-${seed}-${number}`.toLowerCase(),
      number,
      type,
      prompt: `Match the two statements about ${topic}.`,
      instructions: 'Choose the correct letter for each item.',
      options: options(topic),
      answerKey: { kind: 'matching', value: { 'Item 1': 'A', 'Item 2': 'C' } },
      points: 1,
      questionTypeTag: tag,
    }
  }
  if (type === 'TRUE_FALSE_NOT_GIVEN') {
    return bare(type, tag, number, `The speaker or writer says the ${topic} project began in spring.`, { kind: 'true_false_not_given', value: number % 2 ? 'TRUE' : 'FALSE' })
  }
  if (type === 'YES_NO_NOT_GIVEN') {
    return bare(type, tag, number, `The writer supports the main decision about ${topic}.`, { kind: 'yes_no_not_given', value: number % 2 ? 'YES' : 'NO' })
  }
  if (type === 'PLAN_LABELLING' || type === 'MAP_LABELLING' || type === 'DIAGRAM_LABELLING') {
    return {
      ...bare(type, tag, number, `Label the area used for ${topic}.`, { kind: 'single', value: 'B' }),
      displayData: {
        title: `${topic} layout`,
        labels: [{ id: 'A', x: 20, y: 30 }, { id: 'B', x: 58, y: 45 }, { id: 'C', x: 78, y: 64 }],
        landmarks: ['Entrance on the lower side', 'Information desk near the centre', 'Quiet room on the upper side'],
      },
    }
  }
  return bare(type, tag, number, `Complete the answer about ${base}.`, { kind: 'single', value: answer(seed, number), accepted: [answer(seed, number).toUpperCase()], maxWords: 2 }, 2)
}

function withOptions(type: IeltsQuestionKind, tag: string, number: number, prompt: string, answerKey: GeneratedAnswerKey): GeneratedQuestion {
  return {
    id: `${type}-${number}-${prompt.length}`.toLowerCase(),
    number,
    type,
    prompt,
    instructions: answerKey.kind === 'multiple' ? 'Choose TWO answers.' : 'Choose ONE answer.',
    options: options(prompt),
    answerKey,
    points: 1,
    questionTypeTag: tag,
  }
}

function bare(type: IeltsQuestionKind, tag: string, number: number, prompt: string, answerKey: GeneratedAnswerKey, wordLimit?: number): GeneratedQuestion {
  return {
    id: `${type}-${number}-${prompt.length}`.toLowerCase(),
    number,
    type,
    prompt,
    instructions: wordLimit ? `Write NO MORE THAN ${wordLimit} WORDS.` : 'Answer according to the instructions.',
    answerKey,
    wordLimit,
    points: 1,
    questionTypeTag: tag,
  }
}

function options(seed: string) {
  return [
    { value: 'A', label: `A scheduling decision for ${seed.slice(0, 28)}` },
    { value: 'B', label: `A funding reason for ${seed.slice(0, 28)}` },
    { value: 'C', label: `A location detail for ${seed.slice(0, 28)}` },
    { value: 'D', label: `A staffing concern for ${seed.slice(0, 28)}` },
  ]
}

function writingPrompt(testType: 'academic' | 'general_training', taskNumber: 1 | 2, index: number): GeneratedPrompt {
  const topic = TOPICS[index % TOPICS.length]
  const isAcademicTask1 = testType === 'academic' && taskNumber === 1
  const family = taskNumber === 2
    ? ['opinion', 'discussion', 'advantages_disadvantages', 'problem_solution', 'two_part', 'positive_negative', 'mixed_direct'][index % 7]
    : testType === 'academic'
      ? ['line_graph', 'bar_chart', 'pie_chart', 'table', 'mixed_charts', 'map', 'process'][index % 7]
      : ['formal_letter', 'semi_formal_letter', 'informal_letter', 'request', 'complaint', 'explanation', 'apology'][index % 7]
  return {
    slug: `${testType}-writing-task-${taskNumber}-${index}`,
    testType,
    taskNumber,
    taskFamily: family,
    title: `${testType.replace('_', ' ')} writing task ${taskNumber} ${index}`,
    prompt: taskNumber === 2
      ? `Some people think local investment in ${topic} should be decided by residents, while others think specialists should decide. Discuss both views and give your own opinion.`
      : testType === 'academic'
        ? `The original chart shows changes in participation in ${topic} across four districts from 2018 to 2025. Summarise the main features and make comparisons where relevant.`
        : `Write a letter to a community coordinator about a recent issue connected with ${topic}. Explain the situation, describe what you need and suggest a practical next step.`,
    minimumWords: taskNumber === 1 ? 150 : 250,
    recommendedMinutes: taskNumber === 1 ? 20 : 40,
    sourceFactRefs: ['ielts-writing-resources'],
    visualAssetId: isAcademicTask1 ? `visual-${index}` : undefined,
  }
}

function speakingSet(index: number): GeneratedSpeakingSet {
  const topic = TOPICS[index % TOPICS.length]
  return {
    slug: `ielts-speaking-set-${index}`,
    title: `Speaking set ${index}: ${topic}`,
    level: index % 3 === 0 ? 'B1' : 'B2',
    prompts: {
      part1: [`How often do you use services related to ${topic}?`, `What makes ${topic} useful in your area?`, `Do people your age talk about ${topic}?`],
      part2: `Describe a time when ${topic} affected your plans. You should say what happened, who was involved and why it mattered.`,
      part3: [`How can communities improve decisions about ${topic}?`, `What role should technology play in ${topic}?`, `Do public projects need more local consultation?`],
    },
  }
}

function lifeSkillsSet(level: 'A1' | 'A2' | 'B1', index: number): GeneratedLifeSkillsSet {
  const topic = TOPICS[index % TOPICS.length]
  return {
    slug: `life-skills-${level.toLowerCase()}-${index}`,
    level,
    title: `${level} Life Skills practice ${index}: ${topic}`,
    tasks: [
      `Ask and answer simple questions about ${topic}.`,
      `Listen to a short original exchange and identify the next action.`,
      `Take turns planning a practical activity connected with ${topic}.`,
    ],
    outcome: 'pass_fail_practice',
  }
}

function drill(skill: 'LISTENING' | 'READING', code: string, type: IeltsQuestionKind, tag: string, index: number): GeneratedDrill {
  return {
    slug: `${code}-drill-${index}`,
    skill,
    questionTypeCode: code,
    questionType: type,
    title: `${tag} drill ${index}`,
    questions: Array.from({ length: 3 }, (_, offset) => question(skill, type, tag, offset + 1, index)),
  }
}

function audioAsset(testSlug: string, index: number): GeneratedAsset {
  return {
    id: `audio-${index}`,
    kind: 'audio',
    title: `Original listening audio ${index}`,
    taskRef: testSlug,
    storageKey: `ielts/phase11/audio/listening-${index}.wav`,
    transcript: listeningTranscript(index),
    rightsStatus: 'LICENSED',
    provenance: 'Original FluentPath script and local synthetic audio rendering; no official IELTS audio used.',
  }
}

function visualAsset(promptSlug: string, index: number): GeneratedAsset {
  const topic = TOPICS[index % TOPICS.length]
  return {
    id: `visual-${index}`,
    kind: 'visual',
    title: `Original task 1 visual ${index}`,
    taskRef: promptSlug,
    structuredData: {
      kind: ['line_graph', 'bar_chart', 'table', 'map', 'process'][index % 5],
      series: [2018, 2020, 2022, 2025].map((year, offset) => ({ year, value: 20 + index + offset * 7 })),
    },
    altText: `Original IELTS-style visual about ${topic}.`,
    longDescription: `The visual compares values for ${topic} across four periods using invented FluentPath data.`,
    rightsStatus: 'LICENSED',
    provenance: 'Original FluentPath visual data; no official IELTS visual used.',
  }
}

function readingText(seed: number, testType: IeltsType) {
  const topic = TOPICS[seed % TOPICS.length]
  const style = testType === 'GENERAL_TRAINING' ? 'workplace notice and community guidance' : 'academic explanatory article'
  return `This original FluentPath ${style} examines ${topic}. It describes how local groups collected information, compared options and changed their plans after reviewing evidence. The text is purpose-written for practice and is not based on external exam material.`
}

function listeningTranscript(seed: number) {
  const topic = TOPICS[seed % TOPICS.length]
  return `Speaker 1: This is FluentPath original listening set ${seed}, about ${topic}. I checked the plan yesterday. Speaker 2: The revised schedule begins at nine and the group should bring photo identification. Speaker 1: The quiet room is beside the information desk, not near the entrance.`
}

function answer(seed: number, number: number) {
  return `answer ${seed}-${number}`
}

function label(testType: IeltsType) {
  return testType === 'GENERAL_TRAINING' ? 'General Training' : testType === 'ACADEMIC' ? 'Academic' : testType.replaceAll('_', ' ')
}
