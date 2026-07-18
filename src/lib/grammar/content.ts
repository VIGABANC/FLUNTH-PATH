import type { CefrLevel, ExerciseType, SectionType } from '@prisma/client'

export type GrammarLessonMeta = {
  orderIndex: number
  title: string
  slug: string
  objective: string
}

export type GrammarPilotContent = {
  concepts: Array<{ name: string; description: string; cefrLevel: CefrLevel }>
  sections: Array<{ type: SectionType; title: string; content: Record<string, unknown> }>
  exercises: Array<{
    type: ExerciseType
    block: 'DIAGNOSTIC' | 'CONTROLLED_PRACTICE' | 'FREE_PRODUCTION' | 'CHECKPOINT'
    hint?: string
    questions: Array<{
      prompt: string
      cefrLevel: CefrLevel
      explanation: string
      options?: Array<{ text: string; isCorrect: boolean }>
      accepted?: string[]
    }>
  }>
  sources: Array<{ label: string; url: string; publisher: string }>
}

const A1_LESSONS: GrammarLessonMeta[] = [
  ['The English sentence', 'a1-01-english-sentence', 'Recognise a basic subject-verb-object sentence and standard word order.'],
  ['Subject pronouns', 'a1-02-subject-pronouns', 'Use I, you, he, she, it, we and they as sentence subjects.'],
  ['The verb be', 'a1-03-verb-be', 'Form affirmative, negative and question forms of am/is/are.'],
  ['Positive, negative and question forms', 'a1-04-pos-neg-question', 'Transform simple clauses between affirmative, negative and interrogative forms.'],
  ['Articles: a, an and the', 'a1-05-articles', 'Choose basic definite and indefinite articles correctly.'],
  ['Singular and plural nouns', 'a1-06-plural-nouns', 'Form regular and high-frequency irregular plurals.'],
  ['This, that, these and those', 'a1-07-demonstratives', 'Use demonstratives for singular/plural and near/far reference.'],
  ['Possessive adjectives', 'a1-08-possessive-adjectives', 'Use my, your, his, her, its, our and their before nouns.'],
  ["Possessive 's", 'a1-09-possessive-s', 'Express possession with singular and plural noun phrases.'],
  ['Have and have got', 'a1-10-have-got', 'Talk about possession and relationships with have/have got.'],
  ['There is and there are', 'a1-11-there-is-are', 'Describe the existence and location of people and things.'],
  ['Present simple', 'a1-12-present-simple', 'Describe habits, facts and regular events.'],
  ['Third-person singular', 'a1-13-third-person-singular', 'Apply -s/-es and common spelling rules with he/she/it.'],
  ['Adverbs of frequency', 'a1-14-adverbs-frequency', 'Place always, usually, often, sometimes and never correctly.'],
  ['Yes/no questions', 'a1-15-yes-no-questions', 'Build present-simple and be yes/no questions with short answers.'],
  ['Question words', 'a1-16-question-words', 'Use who, what, where, when, why and how.'],
  ['Can and cannot', 'a1-17-can-cannot', 'Express ability, possibility and basic requests.'],
  ['Imperatives', 'a1-18-imperatives', 'Give instructions, directions and warnings.'],
  ['Object pronouns', 'a1-19-object-pronouns', 'Use me, you, him, her, it, us and them as objects.'],
  ['Basic prepositions of place', 'a1-20-prepositions-place', 'Use in, on and at for location.'],
  ['Basic prepositions of time', 'a1-21-prepositions-time', 'Use at, in and on for times and dates.'],
  ['Present continuous', 'a1-22-present-continuous', 'Describe actions in progress and temporary situations.'],
  ['Present simple vs present continuous', 'a1-23-ps-vs-pc', 'Contrast habits or states with temporary actions in progress.'],
  ['Countable and uncountable nouns', 'a1-24-countable-uncountable', 'Distinguish count nouns from mass nouns.'],
  ['Some, any, much and many', 'a1-25-some-any-much-many', 'Choose common quantity expressions in statements, questions and negatives.'],
  ['Basic conjunctions', 'a1-26-conjunctions', 'Join simple ideas using and, but, because and so.'],
].map(([title, slug, objective], index) => ({ title, slug, objective, orderIndex: index + 1 }))

const A2_TITLES = [
  'Past form of be', 'Past simple regular verbs', 'Past simple irregular verbs', 'Past simple questions and negatives',
  'Past continuous', 'Past simple vs past continuous', 'Present perfect introduction', 'Ever and never',
  'Just, already, yet and still', 'Present perfect vs past simple', 'Going to', 'Will and shall',
  'Present continuous for arrangements', 'Future form comparison', 'Comparative adjectives', 'Superlative adjectives',
  'As...as', 'Too and enough', 'Much, many, a lot of, few and little', 'Should and should not',
  'Must, must not and have to', 'May and might', 'Infinitive of purpose', 'Verb + infinitive',
  'Verb + -ing introduction', 'First conditional', 'Zero conditional', 'Defining relative clauses',
  'Basic passive voice', 'Used to', 'Question tags', 'Indirect questions introduction',
]

const B1_TITLES = [
  'Review of present tenses', 'Review of past tenses', 'Present perfect vs past simple', 'Present perfect continuous',
  'Present perfect simple vs continuous', 'Narrative tenses', 'Past perfect', 'Future forms review',
  'Future probability', 'Zero, first and second conditionals', 'Unless, as long as and provided that',
  'Modals of obligation and permission', 'Modals of possibility and deduction', 'Present and past passive',
  'Future and perfect passive', 'Reported statements', 'Reported questions and commands',
  'Defining and non-defining relative clauses', 'Gerunds and infinitives', 'Verb patterns', 'Articles and zero article',
  'Advanced quantifiers', 'Reflexive and reciprocal pronouns', 'Indirect questions', 'Causative have and get',
  'Wish and if only introduction', 'Purpose, reason and result clauses', 'Contrast and concession',
  'Phrasal-verb grammar', 'Adjective and preposition combinations',
]

const B2_TITLES = [
  'Advanced tense review', 'Future continuous', 'Future perfect', 'Future perfect continuous', 'Third conditional',
  'Mixed conditionals', 'Advanced wishes and regrets', 'Modal perfect forms', 'Past deduction and speculation',
  'Advanced passive structures', 'Passive reporting structures', 'Have/get something done',
  'Advanced reported speech', 'Reporting verbs', 'Participle clauses', 'Reduced relative clauses',
  'Inversion after negative expressions', 'Cleft sentences', 'Ellipsis and substitution', 'Advanced article use',
  'Discourse markers', 'Nominalisation', 'Determiners and their distinctions',
  'Complex prepositions and dependent prepositions', 'Fronting and emphasis', 'Hedging language',
  'So and such for emphasis', 'Comparative and superlative advanced', 'Complex noun phrases',
  'Formal and informal register', 'Academic writing grammar', 'IELTS grammar review',
]

function slugify(level: CefrLevel, index: number, title: string) {
  return `${level.toLowerCase()}-${String(index).padStart(2, '0')}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
}

function generatedLessons(level: CefrLevel, titles: string[]): GrammarLessonMeta[] {
  return titles.map((title, index) => ({
    title,
    slug: slugify(level, index + 1, title),
    objective: `Use ${title.toLowerCase()} accurately in ${level} communication tasks.`,
    orderIndex: index + 1,
  }))
}

export const GRAMMAR_CURRICULUM: Record<CefrLevel, GrammarLessonMeta[]> = {
  A1: A1_LESSONS,
  A2: generatedLessons('A2', A2_TITLES),
  B1: generatedLessons('B1', B1_TITLES),
  B2: generatedLessons('B2', B2_TITLES),
}

const pilot = (
  slug: string,
  concept: string,
  source: { label: string; url: string; publisher: string },
  examples: string[],
  checkpointPrompt: string,
  checkpointOptions: string[],
  correctOption: string,
): GrammarPilotContent => ({
  concepts: [{ name: concept, description: `Core A1 control of ${concept.toLowerCase()}.`, cefrLevel: 'A1' }],
  sections: [
    {
      type: 'CONTEXT',
      title: 'Context',
      content: {
        text: `Read the short model and notice how ${concept.toLowerCase()} works in a real sentence.`,
        dialogue: [
          { speaker: 'Mina', line: examples[0] },
          { speaker: 'Sam', line: examples[1] },
        ],
      },
    },
    {
      type: 'MEANING_USE',
      title: 'Meaning and Use',
      content: {
        points: [
          `Use this grammar point to make a clear A1 sentence.`,
          'Focus on the form before you add extra information.',
          'Check the subject, verb and small function words carefully.',
        ],
      },
    },
    {
      type: 'FORM_TABLE',
      title: 'Form',
      content: {
        headers: ['Part', 'Example', 'What to check'],
        rows: [
          ['Subject', examples[0].split(' ')[0], 'Who or what the sentence is about'],
          ['Verb / grammar form', examples[0].split(' ')[1] ?? examples[0], 'The required grammar form'],
          ['Rest of sentence', examples[0].split(' ').slice(2).join(' '), 'Extra meaning'],
        ],
      },
    },
    {
      type: 'COMMON_ERRORS',
      title: 'Common Errors',
      content: {
        errors: [
          { wrong: checkpointOptions.find((option) => option !== correctOption) ?? checkpointPrompt, right: correctOption, tip: 'Use the form from the lesson table.' },
        ],
      },
    },
  ],
  exercises: [
    {
      type: 'MULTIPLE_CHOICE',
      block: 'DIAGNOSTIC',
      hint: 'Choose the sentence that sounds complete and natural.',
      questions: [{
        prompt: checkpointPrompt,
        cefrLevel: 'A1',
        explanation: `${correctOption} is the correct A1 form for this lesson.`,
        options: checkpointOptions.map((text) => ({ text, isCorrect: text === correctOption })),
      }],
    },
    {
      type: 'FILL_BLANK',
      block: 'CONTROLLED_PRACTICE',
      questions: [{
        prompt: `Complete the model sentence: ${examples[0].replace(correctOption, '___')}`,
        cefrLevel: 'A1',
        explanation: `The expected answer is "${correctOption}".`,
        accepted: [correctOption],
      }],
    },
    {
      type: 'FREE_PRODUCTION',
      block: 'FREE_PRODUCTION',
      questions: [{
        prompt: `Write one original sentence using ${concept.toLowerCase()}.`,
        cefrLevel: 'A1',
        explanation: 'Open production is reviewed separately from fixed-answer scoring.',
      }],
    },
    {
      type: 'MULTIPLE_CHOICE',
      block: 'CHECKPOINT',
      questions: [{
        prompt: checkpointPrompt,
        cefrLevel: 'A1',
        explanation: `${correctOption} matches the grammar rule.`,
        options: checkpointOptions.map((text) => ({ text, isCorrect: text === correctOption })),
      }],
    },
  ],
  sources: [source],
})

export const PILOT_GRAMMAR_CONTENT: Record<string, GrammarPilotContent> = {
  'a1-01-english-sentence': pilot(
    'a1-01-english-sentence',
    'Subject verb object word order',
    { label: 'CAM-WORD', url: 'https://dictionary.cambridge.org/grammar/british-grammar/word-order-structures', publisher: 'Cambridge' },
    ['Sara reads books.', 'My brother plays football.'],
    'Which sentence has standard English word order?',
    ['Football plays Sara.', 'Sara plays football.', 'Plays Sara football.'],
    'Sara plays football.',
  ),
  'a1-02-subject-pronouns': pilot(
    'a1-02-subject-pronouns',
    'Subject pronouns',
    { label: 'CAM-PERS', url: 'https://dictionary.cambridge.org/grammar/british-grammar/pronouns-personal-i-me-you-him-it-they-etc', publisher: 'Cambridge' },
    ['She studies English.', 'They live near me.'],
    'Maria is my teacher. ___ is very kind.',
    ['He', 'She', 'It'],
    'She',
  ),
  'a1-03-verb-be': pilot(
    'a1-03-verb-be',
    'Present simple be',
    { label: 'BC-BE', url: 'https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple-be', publisher: 'British Council' },
    ['She is a doctor.', 'They are ready.'],
    'Choose the correct form: She ___ a doctor.',
    ['am', 'is', 'are'],
    'is',
  ),
  'a1-04-pos-neg-question': pilot(
    'a1-04-pos-neg-question',
    'Positive negative and question forms',
    { label: 'BC-Q', url: 'https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/question-forms', publisher: 'British Council' },
    ['She does not eat meat.', 'Do they work here?'],
    'Which sentence is correct?',
    ["She don't like tea.", "She doesn't like tea.", 'She not likes tea.'],
    "She doesn't like tea.",
  ),
  'a1-05-articles': pilot(
    'a1-05-articles',
    'Articles a an and the',
    { label: 'BC-ART', url: 'https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2-grammar/articles-a-an-the', publisher: 'British Council' },
    ['An engineer works here.', 'The cafe is on the corner.'],
    'Choose the correct article: She wants to be ___ engineer.',
    ['a', 'an', 'the'],
    'an',
  ),
}

export function allGrammarLessons() {
  return Object.entries(GRAMMAR_CURRICULUM).flatMap(([level, lessons]) =>
    lessons.map((lesson) => ({ ...lesson, cefrLevel: level as CefrLevel })),
  )
}
