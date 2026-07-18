import * as dotenv from 'dotenv'
import { PrismaClient, CefrLevel, ContentStatus, ExerciseType, SectionType, MasteryState, RightsStatus } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { seedPhase4 } from './phase4-seed'
import { seedPhase5 } from './phase5-seed'
import { seedPhase6 } from './phase6-seed'
import { seedPhase7 } from './phase7-seed'
import { seedPhase8 } from './phase8-seed'

dotenv.config({ path: '.env.local' })
dotenv.config()

const adapter = new PrismaPg(process.env.DATABASE_URL!)
const prisma = new PrismaClient({ adapter })

// ─────────────────────────────────────────────────────────────────────────────
// CURRICULUM DEFINITIONS
// ─────────────────────────────────────────────────────────────────────────────

const A1_LESSONS = [
  { orderIndex: 1, title: 'The English sentence', slug: 'a1-01-english-sentence', objective: 'Recognise a basic subject–verb–object sentence and standard word order.' },
  { orderIndex: 2, title: 'Subject pronouns', slug: 'a1-02-subject-pronouns', objective: 'Use I, you, he, she, it, we and they as sentence subjects.' },
  { orderIndex: 3, title: 'The verb be', slug: 'a1-03-verb-be', objective: 'Form affirmative, negative and question forms of am/is/are.' },
  { orderIndex: 4, title: 'Positive, negative and question forms', slug: 'a1-04-pos-neg-question', objective: 'Transform simple clauses between affirmative, negative and interrogative forms.' },
  { orderIndex: 5, title: 'Articles: a, an and the', slug: 'a1-05-articles', objective: 'Choose basic definite and indefinite articles correctly.' },
  { orderIndex: 6, title: 'Singular and plural nouns', slug: 'a1-06-plural-nouns', objective: 'Form regular and high-frequency irregular plurals.' },
  { orderIndex: 7, title: 'This, that, these and those', slug: 'a1-07-demonstratives', objective: 'Use demonstratives for singular/plural and near/far reference.' },
  { orderIndex: 8, title: 'Possessive adjectives', slug: 'a1-08-possessive-adjectives', objective: 'Use my, your, his, her, its, our and their before nouns.' },
  { orderIndex: 9, title: "Possessive 's", slug: 'a1-09-possessive-s', objective: 'Express possession with singular and plural noun phrases.' },
  { orderIndex: 10, title: 'Have and have got', slug: 'a1-10-have-got', objective: 'Talk about possession and relationships with have/have got.' },
  { orderIndex: 11, title: 'There is and there are', slug: 'a1-11-there-is-are', objective: 'Describe the existence and location of people and things.' },
  { orderIndex: 12, title: 'Present simple', slug: 'a1-12-present-simple', objective: 'Describe habits, facts and regular events.' },
  { orderIndex: 13, title: 'Third-person singular', slug: 'a1-13-third-person-singular', objective: 'Apply -s/-es and common spelling rules with he/she/it.' },
  { orderIndex: 14, title: 'Adverbs of frequency', slug: 'a1-14-adverbs-frequency', objective: 'Place always, usually, often, sometimes and never correctly.' },
  { orderIndex: 15, title: 'Yes/no questions', slug: 'a1-15-yes-no-questions', objective: 'Build present-simple and be yes/no questions with short answers.' },
  { orderIndex: 16, title: 'Question words', slug: 'a1-16-question-words', objective: 'Use who, what, where, when, why and how.' },
  { orderIndex: 17, title: 'Can and cannot', slug: 'a1-17-can-cannot', objective: 'Express ability, possibility and basic requests.' },
  { orderIndex: 18, title: 'Imperatives', slug: 'a1-18-imperatives', objective: 'Give instructions, directions and warnings.' },
  { orderIndex: 19, title: 'Object pronouns', slug: 'a1-19-object-pronouns', objective: 'Use me, you, him, her, it, us and them as objects.' },
  { orderIndex: 20, title: 'Basic prepositions of place', slug: 'a1-20-prepositions-place', objective: 'Use in, on and at for location.' },
  { orderIndex: 21, title: 'Basic prepositions of time', slug: 'a1-21-prepositions-time', objective: 'Use at, in and on for times and dates.' },
  { orderIndex: 22, title: 'Present continuous', slug: 'a1-22-present-continuous', objective: 'Describe actions in progress and temporary situations.' },
  { orderIndex: 23, title: 'Present simple vs present continuous', slug: 'a1-23-ps-vs-pc', objective: 'Contrast habits/states with temporary actions in progress.' },
  { orderIndex: 24, title: 'Countable and uncountable nouns', slug: 'a1-24-countable-uncountable', objective: 'Distinguish count nouns from mass nouns.' },
  { orderIndex: 25, title: 'Some, any, much and many', slug: 'a1-25-some-any-much-many', objective: 'Choose common quantity expressions in statements, questions and negatives.' },
  { orderIndex: 26, title: 'Basic conjunctions', slug: 'a1-26-conjunctions', objective: 'Join simple ideas using and, but, because and so.' },
]

const A2_LESSONS = [
  { orderIndex: 1, title: 'Past form of be', slug: 'a2-01-past-be' },
  { orderIndex: 2, title: 'Past simple regular verbs', slug: 'a2-02-past-simple-regular' },
  { orderIndex: 3, title: 'Past simple irregular verbs', slug: 'a2-03-past-simple-irregular' },
  { orderIndex: 4, title: 'Past simple questions and negatives', slug: 'a2-04-past-simple-qn' },
  { orderIndex: 5, title: 'Past continuous', slug: 'a2-05-past-continuous' },
  { orderIndex: 6, title: 'Past simple vs past continuous', slug: 'a2-06-ps-vs-pc' },
  { orderIndex: 7, title: 'Present perfect introduction', slug: 'a2-07-present-perfect' },
  { orderIndex: 8, title: 'Ever and never', slug: 'a2-08-ever-never' },
  { orderIndex: 9, title: 'Just, already, yet and still', slug: 'a2-09-just-already-yet' },
  { orderIndex: 10, title: 'Present perfect vs past simple', slug: 'a2-10-pp-vs-ps' },
  { orderIndex: 11, title: 'Going to', slug: 'a2-11-going-to' },
  { orderIndex: 12, title: 'Will and shall', slug: 'a2-12-will-shall' },
  { orderIndex: 13, title: 'Present continuous for arrangements', slug: 'a2-13-pc-arrangements' },
  { orderIndex: 14, title: 'Future form comparison', slug: 'a2-14-future-comparison' },
  { orderIndex: 15, title: 'Comparative adjectives', slug: 'a2-15-comparative-adjectives' },
  { orderIndex: 16, title: 'Superlative adjectives', slug: 'a2-16-superlative-adjectives' },
  { orderIndex: 17, title: 'As…as', slug: 'a2-17-as-as' },
  { orderIndex: 18, title: 'Too and enough', slug: 'a2-18-too-enough' },
  { orderIndex: 19, title: 'Much, many, a lot of, few and little', slug: 'a2-19-quantifiers' },
  { orderIndex: 20, title: 'Should and should not', slug: 'a2-20-should' },
  { orderIndex: 21, title: 'Must, must not and have to', slug: 'a2-21-must-have-to' },
  { orderIndex: 22, title: 'May and might', slug: 'a2-22-may-might' },
  { orderIndex: 23, title: 'Infinitive of purpose', slug: 'a2-23-infinitive-purpose' },
  { orderIndex: 24, title: 'Verb + infinitive', slug: 'a2-24-verb-infinitive' },
  { orderIndex: 25, title: 'Verb + -ing introduction', slug: 'a2-25-verb-ing' },
  { orderIndex: 26, title: 'First conditional', slug: 'a2-26-first-conditional' },
  { orderIndex: 27, title: 'Zero conditional', slug: 'a2-27-zero-conditional' },
  { orderIndex: 28, title: 'Defining relative clauses', slug: 'a2-28-defining-relative' },
  { orderIndex: 29, title: 'Basic passive voice', slug: 'a2-29-basic-passive' },
  { orderIndex: 30, title: 'Used to', slug: 'a2-30-used-to' },
  { orderIndex: 31, title: 'Question tags', slug: 'a2-31-question-tags' },
  { orderIndex: 32, title: 'Indirect questions introduction', slug: 'a2-32-indirect-questions' },
]

const B1_LESSONS = [
  { orderIndex: 1, title: 'Review of present tenses', slug: 'b1-01-present-tenses-review' },
  { orderIndex: 2, title: 'Review of past tenses', slug: 'b1-02-past-tenses-review' },
  { orderIndex: 3, title: 'Present perfect vs past simple', slug: 'b1-03-pp-vs-ps' },
  { orderIndex: 4, title: 'Present perfect continuous', slug: 'b1-04-ppc' },
  { orderIndex: 5, title: 'Present perfect simple vs continuous', slug: 'b1-05-pps-vs-ppc' },
  { orderIndex: 6, title: 'Narrative tenses', slug: 'b1-06-narrative-tenses' },
  { orderIndex: 7, title: 'Past perfect', slug: 'b1-07-past-perfect' },
  { orderIndex: 8, title: 'Future forms review', slug: 'b1-08-future-forms-review' },
  { orderIndex: 9, title: 'Future probability', slug: 'b1-09-future-probability' },
  { orderIndex: 10, title: 'Zero, first and second conditionals', slug: 'b1-10-conditionals-012' },
  { orderIndex: 11, title: 'Unless, as long as and provided that', slug: 'b1-11-unless-aslong' },
  { orderIndex: 12, title: 'Modals of obligation and permission', slug: 'b1-12-modals-obligation' },
  { orderIndex: 13, title: 'Modals of possibility and deduction', slug: 'b1-13-modals-possibility' },
  { orderIndex: 14, title: 'Present and past passive', slug: 'b1-14-passive-present-past' },
  { orderIndex: 15, title: 'Future and perfect passive', slug: 'b1-15-passive-future-perfect' },
  { orderIndex: 16, title: 'Reported statements', slug: 'b1-16-reported-statements' },
  { orderIndex: 17, title: 'Reported questions and commands', slug: 'b1-17-reported-questions' },
  { orderIndex: 18, title: 'Defining and non-defining relative clauses', slug: 'b1-18-relative-clauses' },
  { orderIndex: 19, title: 'Gerunds and infinitives', slug: 'b1-19-gerunds-infinitives' },
  { orderIndex: 20, title: 'Verb patterns', slug: 'b1-20-verb-patterns' },
  { orderIndex: 21, title: 'Articles and zero article', slug: 'b1-21-articles-zero' },
  { orderIndex: 22, title: 'Advanced quantifiers', slug: 'b1-22-advanced-quantifiers' },
  { orderIndex: 23, title: 'Reflexive and reciprocal pronouns', slug: 'b1-23-reflexive-pronouns' },
  { orderIndex: 24, title: 'Indirect questions', slug: 'b1-24-indirect-questions' },
  { orderIndex: 25, title: 'Causative have and get', slug: 'b1-25-causative' },
  { orderIndex: 26, title: 'Wish and if only introduction', slug: 'b1-26-wish-if-only' },
  { orderIndex: 27, title: 'Purpose, reason and result clauses', slug: 'b1-27-purpose-reason' },
  { orderIndex: 28, title: 'Contrast and concession', slug: 'b1-28-contrast-concession' },
  { orderIndex: 29, title: 'Phrasal-verb grammar', slug: 'b1-29-phrasal-verbs' },
  { orderIndex: 30, title: 'Adjective and preposition combinations', slug: 'b1-30-adj-prep' },
]

const B2_LESSONS = [
  { orderIndex: 1, title: 'Advanced tense review', slug: 'b2-01-tense-review' },
  { orderIndex: 2, title: 'Future continuous', slug: 'b2-02-future-continuous' },
  { orderIndex: 3, title: 'Future perfect', slug: 'b2-03-future-perfect' },
  { orderIndex: 4, title: 'Future perfect continuous', slug: 'b2-04-future-perfect-continuous' },
  { orderIndex: 5, title: 'Third conditional', slug: 'b2-05-third-conditional' },
  { orderIndex: 6, title: 'Mixed conditionals', slug: 'b2-06-mixed-conditionals' },
  { orderIndex: 7, title: 'Advanced wishes and regrets', slug: 'b2-07-wishes-regrets' },
  { orderIndex: 8, title: 'Modal perfect forms', slug: 'b2-08-modal-perfects' },
  { orderIndex: 9, title: 'Past deduction and speculation', slug: 'b2-09-past-deduction' },
  { orderIndex: 10, title: 'Advanced passive structures', slug: 'b2-10-advanced-passive' },
  { orderIndex: 11, title: 'Passive reporting structures', slug: 'b2-11-passive-reporting' },
  { orderIndex: 12, title: 'Have/get something done', slug: 'b2-12-causative-advanced' },
  { orderIndex: 13, title: 'Advanced reported speech', slug: 'b2-13-reported-speech-advanced' },
  { orderIndex: 14, title: 'Reporting verbs', slug: 'b2-14-reporting-verbs' },
  { orderIndex: 15, title: 'Participle clauses', slug: 'b2-15-participle-clauses' },
  { orderIndex: 16, title: 'Reduced relative clauses', slug: 'b2-16-reduced-relative' },
  { orderIndex: 17, title: 'Inversion after negative expressions', slug: 'b2-17-inversion' },
  { orderIndex: 18, title: 'Cleft sentences', slug: 'b2-18-cleft-sentences' },
  { orderIndex: 19, title: 'Ellipsis and substitution', slug: 'b2-19-ellipsis-substitution' },
  { orderIndex: 20, title: 'Advanced article use', slug: 'b2-20-advanced-articles' },
  { orderIndex: 21, title: 'Discourse markers', slug: 'b2-21-discourse-markers' },
  { orderIndex: 22, title: 'Nominalisation', slug: 'b2-22-nominalisation' },
  { orderIndex: 23, title: 'Determiners and their distinctions', slug: 'b2-23-determiners' },
  { orderIndex: 24, title: 'Complex prepositions and dependent prepositions', slug: 'b2-24-complex-prepositions' },
  { orderIndex: 25, title: 'Fronting and emphasis', slug: 'b2-25-fronting-emphasis' },
  { orderIndex: 26, title: 'Hedging language', slug: 'b2-26-hedging' },
  { orderIndex: 27, title: 'So and such for emphasis', slug: 'b2-27-so-such' },
  { orderIndex: 28, title: 'Comparative and superlative advanced', slug: 'b2-28-comparatives-advanced' },
  { orderIndex: 29, title: 'Complex noun phrases', slug: 'b2-29-complex-noun-phrases' },
  { orderIndex: 30, title: 'Formal and informal register', slug: 'b2-30-register' },
  { orderIndex: 31, title: 'Academic writing grammar', slug: 'b2-31-academic-grammar' },
  { orderIndex: 32, title: 'IELTS grammar review', slug: 'b2-32-ielts-grammar' },
]

// ─────────────────────────────────────────────────────────────────────────────
// PILOT LESSON CONTENT — 5 FULL A1 LESSONS
// ─────────────────────────────────────────────────────────────────────────────

const PILOT_LESSON_CONTENT: Record<string, {
  sections: Array<{ type: SectionType; title: string; content: object }>;
  exercises: Array<{
    type: ExerciseType; block: string; hint?: string;
    questions: Array<{
      prompt: string; cefrLevel: CefrLevel; explanation: string;
      options?: Array<{ text: string; isCorrect: boolean }>;
      accepted?: string[];
    }>;
  }>;
  sources: Array<{ label: string; url: string; publisher: string }>;
}> = {

  'a1-01-english-sentence': {
    sections: [
      {
        type: 'CONTEXT',
        title: 'A Quick Introduction',
        content: {
          text: 'Every English sentence has a basic structure. Look at this short conversation:',
          dialogue: [
            { speaker: 'Layla', line: 'Tom reads books every day.' },
            { speaker: 'Omar', line: 'Really? My sister reads magazines.' },
          ],
          note: 'Notice: the speaker (subject) + action (verb) + what (object).'
        }
      },
      {
        type: 'MEANING_USE',
        title: 'What is a Sentence?',
        content: {
          points: [
            'An English sentence must have a **subject** (who or what does the action) and a **verb** (the action or state).',
            'A simple statement follows this order: Subject → Verb → Object (SVO).',
            'Example: **She** (subject) **drinks** (verb) **coffee** (object).',
          ]
        }
      },
      {
        type: 'FORM_TABLE',
        title: 'SVO Structure',
        content: {
          headers: ['Subject', 'Verb', 'Object'],
          rows: [
            ['I', 'eat', 'breakfast.'],
            ['He', 'plays', 'football.'],
            ['They', 'watch', 'films.'],
          ]
        }
      },
      {
        type: 'EXAMPLES',
        title: 'Original Examples',
        content: {
          items: [
            { sentence: 'The cat sleeps on the sofa.', note: 'Subject: the cat | Verb: sleeps | (Location: on the sofa)' },
            { sentence: 'Sara studies English.', note: 'Subject: Sara | Verb: studies | Object: English' },
            { sentence: 'My friends play video games.', note: 'Subject: my friends | Verb: play | Object: video games' },
          ]
        }
      },
      {
        type: 'COMMON_ERRORS',
        title: 'Watch Out!',
        content: {
          errors: [
            { wrong: 'Speaks she English?', right: 'Does she speak English?', tip: 'In statements, the verb follows the subject.' },
            { wrong: 'Every day I go school.', right: 'Every day I go to school.', tip: 'Prepositions are required before location nouns.' },
          ]
        }
      }
    ],
    exercises: [
      {
        type: 'MULTIPLE_CHOICE', block: 'DIAGNOSTIC', hint: 'Look at the word order.',
        questions: [
          {
            prompt: 'Which sentence has correct English word order?',
            cefrLevel: 'A1',
            explanation: 'English sentences follow Subject + Verb + Object order.',
            options: [
              { text: 'Football plays he.', isCorrect: false },
              { text: 'He plays football.', isCorrect: true },
              { text: 'Plays he football.', isCorrect: false },
            ]
          },
          {
            prompt: 'Identify the VERB in this sentence: "My brother rides his bicycle."',
            cefrLevel: 'A1',
            explanation: 'Rides is the verb — it describes what the subject (my brother) does.',
            options: [
              { text: 'My brother', isCorrect: false },
              { text: 'rides', isCorrect: true },
              { text: 'bicycle', isCorrect: false },
            ]
          }
        ]
      },
      {
        type: 'FILL_BLANK', block: 'CONTROLLED_PRACTICE',
        questions: [
          {
            prompt: 'Rearrange to make a correct sentence: [football / plays / she / every weekend]',
            cefrLevel: 'A1',
            explanation: 'The correct order is: She plays football every weekend.',
            accepted: ['she plays football every weekend', 'She plays football every weekend.']
          },
          {
            prompt: 'Complete the sentence: "The children ___ (play) in the park."',
            cefrLevel: 'A1',
            explanation: '"Play" is the base form used with a plural subject (the children).',
            accepted: ['play', 'Play']
          }
        ]
      },
      {
        type: 'FREE_PRODUCTION', block: 'FREE_PRODUCTION',
        questions: [
          {
            prompt: 'Write one original sentence about what you do every morning. Use Subject + Verb + Object.',
            cefrLevel: 'A1',
            explanation: 'Any clear SVO sentence is acceptable. Example: "I drink coffee every morning."',
          }
        ]
      },
      {
        type: 'MULTIPLE_CHOICE', block: 'CHECKPOINT',
        questions: [
          {
            prompt: 'Which word is the subject in: "My teacher explains grammar clearly."',
            cefrLevel: 'A1',
            explanation: '"My teacher" is the subject — the person who performs the action.',
            options: [
              { text: 'My teacher', isCorrect: true },
              { text: 'explains', isCorrect: false },
              { text: 'grammar', isCorrect: false },
            ]
          },
          {
            prompt: 'Which sentence is in the correct SVO order?',
            cefrLevel: 'A1',
            explanation: '"Sara loves music." follows Subject + Verb + Object.',
            options: [
              { text: 'Loves Sara music.', isCorrect: false },
              { text: 'Sara loves music.', isCorrect: true },
              { text: 'Music Sara loves.', isCorrect: false },
            ]
          }
        ]
      }
    ],
    sources: [
      { label: 'CAM-WORD', url: 'https://dictionary.cambridge.org/grammar/british-grammar/word-order-structures', publisher: 'Cambridge' }
    ]
  },

  'a1-02-subject-pronouns': {
    sections: [
      {
        type: 'CONTEXT', title: 'At the Language School',
        content: {
          dialogue: [
            { speaker: 'Teacher', line: 'Good morning! I am your new teacher.' },
            { speaker: 'Student 1', line: 'Hello! We are happy to meet you.' },
            { speaker: 'Student 2', line: 'She is from Morocco. He is from Algeria.' },
          ],
          note: 'Can you spot all the subject pronouns?'
        }
      },
      {
        type: 'FORM_TABLE', title: 'Subject Pronouns Table',
        content: {
          headers: ['Person', 'Singular', 'Plural'],
          rows: [
            ['First', 'I', 'we'],
            ['Second', 'you', 'you'],
            ['Third (m)', 'he', 'they'],
            ['Third (f)', 'she', 'they'],
            ['Third (n)', 'it', 'they'],
          ],
          notes: '"You" is the same for singular and plural in English.'
        }
      },
      {
        type: 'PRONUNCIATION_NOTES', title: 'Pronunciation Tips',
        content: {
          items: [
            { word: 'I', ipa: '/aɪ/', note: 'Always written as a capital letter, even mid-sentence.' },
            { word: 'he / she / it', ipa: '/hiː/ /ʃiː/ /ɪt/', note: 'These replace a specific person or thing already mentioned.' },
          ]
        }
      },
      {
        type: 'COMMON_ERRORS', title: 'Common Mistakes',
        content: {
          errors: [
            { wrong: 'Me and my friend are students.', right: 'My friend and I are students.', tip: '"I" comes after other people when listing.' },
            { wrong: 'She and him live here.', right: 'She and he live here.', tip: 'Use subject form (he, she, we) before the verb.' },
          ]
        }
      }
    ],
    exercises: [
      {
        type: 'MULTIPLE_CHOICE', block: 'DIAGNOSTIC',
        questions: [
          {
            prompt: 'Choose the correct pronoun: "___ is my teacher. She is very kind." (Referring to Maria)',
            cefrLevel: 'A1',
            explanation: '"She" replaces a female name as the subject.',
            options: [{ text: 'He', isCorrect: false }, { text: 'She', isCorrect: true }, { text: 'It', isCorrect: false }]
          }
        ]
      },
      {
        type: 'FILL_BLANK', block: 'CONTROLLED_PRACTICE',
        questions: [
          {
            prompt: 'Replace the noun with the correct pronoun: "Tom and Anna are students. ___ study English."',
            cefrLevel: 'A1',
            explanation: '"They" replaces plural nouns (Tom and Anna).',
            accepted: ['they', 'They']
          },
          {
            prompt: 'Fill in the blank: "___ am from France." (First person singular)',
            cefrLevel: 'A1',
            explanation: '"I" is the first-person singular subject pronoun.',
            accepted: ['I']
          }
        ]
      },
      {
        type: 'FREE_PRODUCTION', block: 'FREE_PRODUCTION',
        questions: [
          {
            prompt: 'Write 3 short sentences about yourself, a friend, and a group. Use I, he/she, and we/they.',
            cefrLevel: 'A1',
            explanation: 'Example answers: "I am a student. She is my friend. We study together."'
          }
        ]
      },
      {
        type: 'MULTIPLE_CHOICE', block: 'CHECKPOINT',
        questions: [
          {
            prompt: 'A dog is sitting in the garden. Which pronoun replaces "a dog"?',
            cefrLevel: 'A1',
            explanation: 'Use "it" for animals and things when gender is not specified.',
            options: [{ text: 'he', isCorrect: false }, { text: 'it', isCorrect: true }, { text: 'they', isCorrect: false }]
          },
          {
            prompt: 'Which sentence is correct?',
            cefrLevel: 'A1',
            explanation: '"We are friends." uses the correct plural subject pronoun.',
            options: [
              { text: 'Us are friends.', isCorrect: false },
              { text: 'We are friends.', isCorrect: true },
              { text: 'Our are friends.', isCorrect: false }
            ]
          }
        ]
      }
    ],
    sources: [
      { label: 'CAM-PERS', url: 'https://dictionary.cambridge.org/grammar/british-grammar/pronouns-personal-i-me-you-him-it-they-etc', publisher: 'Cambridge' }
    ]
  },

  'a1-03-verb-be': {
    sections: [
      {
        type: 'CONTEXT', title: 'First Day at Work',
        content: {
          dialogue: [
            { speaker: 'Manager', line: 'Welcome! I am the manager. My name is David.' },
            { speaker: 'New employee', line: 'Thank you. Are you from London?' },
            { speaker: 'Manager', line: 'No, I am not. I am from Edinburgh. Is this your first job?' },
            { speaker: 'New employee', line: 'Yes, it is! I am very excited.' },
          ]
        }
      },
      {
        type: 'FORM_TABLE', title: 'Be — All Forms',
        content: {
          headers: ['Subject', 'Affirmative', 'Negative', 'Short form +', 'Short form −'],
          rows: [
            ['I', 'am', 'am not', "I'm", "I'm not"],
            ['you', 'are', 'are not', "you're", "you aren't"],
            ['he / she / it', 'is', 'is not', "he's / she's / it's", "he isn't"],
            ['we / they', 'are', 'are not', "we're / they're", "we aren't"],
          ]
        }
      },
      {
        type: 'PRONUNCIATION_NOTES', title: 'Contractions',
        content: {
          items: [
            { form: "I'm", note: "Contraction of 'I am'. Very common in spoken English." },
            { form: "isn't / aren't", note: "Negative contractions. 'Amn't' is not standard; use 'am not'." }
          ]
        }
      },
      {
        type: 'FORM_TABLE', title: 'Questions with Be',
        content: {
          headers: ['Question', 'Short answer (+)', 'Short answer (−)'],
          rows: [
            ['Am I late?', 'Yes, you are.', 'No, you are not.'],
            ['Is she a teacher?', 'Yes, she is.', 'No, she is not.'],
            ['Are they ready?', 'Yes, they are.', 'No, they are not.'],
          ]
        }
      },
      {
        type: 'COMMON_ERRORS', title: 'Frequent Errors',
        content: {
          errors: [
            { wrong: 'She are my sister.', right: 'She is my sister.', tip: 'Use "is" with he/she/it.' },
            { wrong: 'Are I right?', right: 'Am I right?', tip: 'Questions with "I" use "am", not "are".' },
            { wrong: "I'm not happy. But he isn't too.", right: "I'm not happy. But he isn't either.", tip: 'Use "either" (not "too") in negative sentences.' },
          ]
        }
      }
    ],
    exercises: [
      {
        type: 'MULTIPLE_CHOICE', block: 'DIAGNOSTIC',
        questions: [
          {
            prompt: 'Choose the correct form: "She ___ a doctor."',
            cefrLevel: 'A1',
            explanation: '"Is" is used with third-person singular subjects (he, she, it).',
            options: [{ text: 'am', isCorrect: false }, { text: 'is', isCorrect: true }, { text: 'are', isCorrect: false }]
          }
        ]
      },
      {
        type: 'FILL_BLANK', block: 'CONTROLLED_PRACTICE',
        questions: [
          {
            prompt: 'Make negative: "We are tired." → "We ___ tired."',
            cefrLevel: 'A1',
            explanation: '"are not" or "aren\'t" is the negative of "we are".',
            accepted: ['are not', "aren't"]
          },
          {
            prompt: 'Write the question form of: "She is a student." → "___ she a student?"',
            cefrLevel: 'A1',
            explanation: 'To form a question with "be", move the verb before the subject.',
            accepted: ['Is', 'is']
          }
        ]
      },
      {
        type: 'ERROR_CORRECTION', block: 'CONTROLLED_PRACTICE',
        questions: [
          {
            prompt: 'Find and correct the error: "They is my best friends."',
            cefrLevel: 'A1',
            explanation: '"They" needs "are", not "is".',
            accepted: ['They are my best friends.', 'They are my best friends']
          }
        ]
      },
      {
        type: 'FREE_PRODUCTION', block: 'FREE_PRODUCTION',
        questions: [
          {
            prompt: 'Write 4 sentences about yourself and your family using am, is, and are. Include at least one negative.',
            cefrLevel: 'A1',
            explanation: 'Example: "I am 22. My mother is a teacher. We are not rich, but we are happy."'
          }
        ]
      },
      {
        type: 'MULTIPLE_CHOICE', block: 'CHECKPOINT',
        questions: [
          {
            prompt: '"___ they from Brazil?" — "Yes, they ___."',
            cefrLevel: 'A1',
            explanation: 'Questions and short answers with "they" both use "are".',
            options: [
              { text: 'Is / are', isCorrect: false },
              { text: 'Are / are', isCorrect: true },
              { text: 'Are / is', isCorrect: false }
            ]
          },
          {
            prompt: 'Which is the correct contraction of "I am not"?',
            cefrLevel: 'A1',
            explanation: '"I\'m not" is the only contracted negative for "I am not". "Amn\'t" is not standard.',
            options: [
              { text: "I amn't", isCorrect: false },
              { text: "I'm not", isCorrect: true },
              { text: "I aren't", isCorrect: false }
            ]
          }
        ]
      }
    ],
    sources: [
      { label: 'BC-BE', url: 'https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple-be', publisher: 'British Council' }
    ]
  },

  'a1-04-pos-neg-question': {
    sections: [
      {
        type: 'CONTEXT', title: 'Text Messages',
        content: {
          dialogue: [
            { speaker: 'Nadia', line: 'Do you like Italian food?' },
            { speaker: 'Kenji', line: 'Yes, I do! I love pizza. But I don\'t eat meat.' },
            { speaker: 'Nadia', line: 'Really? Does your sister eat meat?' },
            { speaker: 'Kenji', line: 'She doesn\'t eat much. She\'s vegetarian.' },
          ]
        }
      },
      {
        type: 'FORM_TABLE', title: 'Present Simple: All Forms',
        content: {
          headers: ['Form', 'I / you / we / they', 'he / she / it'],
          rows: [
            ['Affirmative', 'I work. They play.', 'She works. He plays.'],
            ['Negative', "I don't work. They don't play.", "She doesn't work. He doesn't play."],
            ['Question', 'Do you work? Do they play?', 'Does she work? Does he play?'],
          ],
          notes: 'The main verb NEVER changes in questions or negatives — only do/does changes.'
        }
      },
      {
        type: 'PRONUNCIATION_NOTES', title: 'Do vs Does',
        content: {
          items: [
            { word: 'do', note: 'Used with I, you, we, they. Stressed: /duː/' },
            { word: 'does', note: 'Used with he, she, it. Stressed: /dʌz/' },
            { word: "don't / doesn't", note: 'Contractions in negatives: /doʊnt/ / /ˈdʌznt/' }
          ]
        }
      },
      {
        type: 'COMMON_ERRORS', title: 'Common Errors',
        content: {
          errors: [
            { wrong: 'She don\'t understand.', right: 'She doesn\'t understand.', tip: 'Use "doesn\'t" with he/she/it.' },
            { wrong: 'Does she works here?', right: 'Does she work here?', tip: 'After does, use the BASE form (no -s).' },
            { wrong: 'I not like coffee.', right: 'I don\'t like coffee.', tip: 'Use do/does + not to make negatives.' },
          ]
        }
      }
    ],
    exercises: [
      {
        type: 'MULTIPLE_CHOICE', block: 'DIAGNOSTIC',
        questions: [
          {
            prompt: 'Which sentence is correct?',
            cefrLevel: 'A1',
            explanation: 'With "she" we use "doesn\'t", not "don\'t".',
            options: [
              { text: "She don't like cheese.", isCorrect: false },
              { text: "She doesn't like cheese.", isCorrect: true },
              { text: "She not like cheese.", isCorrect: false }
            ]
          }
        ]
      },
      {
        type: 'FILL_BLANK', block: 'CONTROLLED_PRACTICE',
        questions: [
          {
            prompt: 'Make negative: "He plays the guitar." → "He ___ the guitar."',
            cefrLevel: 'A1',
            explanation: '"doesn\'t play" — use doesn\'t + base form with he/she/it.',
            accepted: ["doesn't play", 'does not play']
          },
          {
            prompt: 'Make a question: "They work on Saturdays." → "___ they work on Saturdays?"',
            cefrLevel: 'A1',
            explanation: '"Do" introduces questions with I/you/we/they.',
            accepted: ['Do', 'do']
          }
        ]
      },
      {
        type: 'SENTENCE_REWRITE', block: 'CONTROLLED_PRACTICE',
        questions: [
          {
            prompt: 'Rewrite as a question: "Maria studies at the university."',
            cefrLevel: 'A1',
            explanation: 'Does + subject + base verb: "Does Maria study at the university?"',
            accepted: ['Does Maria study at the university?', 'Does Maria study at the university']
          }
        ]
      },
      {
        type: 'FREE_PRODUCTION', block: 'FREE_PRODUCTION',
        questions: [
          {
            prompt: 'Write 3 sentences about your daily routine: one affirmative, one negative, and one question.',
            cefrLevel: 'A1',
            explanation: 'Example: "I eat breakfast at 7am. I don\'t drink coffee. Do you exercise in the morning?"'
          }
        ]
      },
      {
        type: 'MULTIPLE_CHOICE', block: 'CHECKPOINT',
        questions: [
          {
            prompt: '"___ your brother work in a hospital?" — "No, he ___."',
            cefrLevel: 'A1',
            explanation: 'Questions with he/she/it use "Does". Negative short answer: "he doesn\'t".',
            options: [
              { text: "Do / doesn't", isCorrect: false },
              { text: "Does / doesn't", isCorrect: true },
              { text: "Does / don't", isCorrect: false }
            ]
          },
          {
            prompt: 'Choose the correct form: "We ___ understand the question."',
            cefrLevel: 'A1',
            explanation: 'With "we", the negative is "don\'t understand".',
            options: [
              { text: "doesn't", isCorrect: false },
              { text: "don't", isCorrect: true },
              { text: "not", isCorrect: false }
            ]
          }
        ]
      }
    ],
    sources: [
      { label: 'BC-Q', url: 'https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/question-forms', publisher: 'British Council' }
    ]
  },

  'a1-05-articles': {
    sections: [
      {
        type: 'CONTEXT', title: 'Buying Coffee',
        content: {
          dialogue: [
            { speaker: 'Customer', line: 'Excuse me, is there a café near here?' },
            { speaker: 'Passer-by', line: 'Yes! There is a café on the corner. It is called "The Blue Cup".' },
            { speaker: 'Customer', line: 'Thank you. I want a large coffee and an orange juice.' },
          ],
          note: 'Notice how "a/an" is used for first mentions and "the" for specific ones.'
        }
      },
      {
        type: 'MEANING_USE', title: 'A, An or The?',
        content: {
          rules: [
            { article: 'a', use: 'One of many (non-specific). Before consonant sounds.', example: 'I have a car. She is a teacher.' },
            { article: 'an', use: 'One of many (non-specific). Before vowel sounds.', example: 'He eats an apple. She is an engineer.' },
            { article: 'the', use: 'The specific one. Both speaker and listener know which one.', example: 'Pass me the salt. The sun is bright today.' },
            { article: '(none)', use: 'General statements with plurals and uncountable nouns.', example: 'I like music. Dogs are friendly.' },
          ]
        }
      },
      {
        type: 'PRONUNCIATION_NOTES', title: 'A vs An — Sound Rule',
        content: {
          items: [
            { note: 'Use AN before a vowel sound (not just a vowel letter): an hour /aʊər/, an MBA /ɛm biː eɪ/' },
            { note: 'Use A before a consonant sound: a university /juːnɪˈvɜːsɪti/, a European /ˌjʊərəˈpiːən/' }
          ]
        }
      },
      {
        type: 'COMMON_ERRORS', title: 'Typical Mistakes',
        content: {
          errors: [
            { wrong: 'She is the teacher in my school.', right: 'She is a teacher in my school. / She is the teacher I told you about.', tip: 'Use "a" when the person is not specifically identified. Use "the" when both speakers know which one.' },
            { wrong: 'I want an sandwich.', right: 'I want a sandwich.', tip: '"Sandwich" starts with a consonant sound /s/, so use "a".' },
            { wrong: 'The life is beautiful.', right: 'Life is beautiful.', tip: 'No article is used for abstract nouns used generally.' },
          ]
        }
      }
    ],
    exercises: [
      {
        type: 'MULTIPLE_CHOICE', block: 'DIAGNOSTIC',
        questions: [
          {
            prompt: 'Choose the correct article: "She wants to be ___ engineer."',
            cefrLevel: 'A1',
            explanation: '"An" is used before vowel sounds. "Engineer" starts with a vowel sound /ɛ/.',
            options: [{ text: 'a', isCorrect: false }, { text: 'an', isCorrect: true }, { text: 'the', isCorrect: false }]
          }
        ]
      },
      {
        type: 'FILL_BLANK', block: 'CONTROLLED_PRACTICE',
        questions: [
          {
            prompt: 'Fill in: "I saw ___ film last night. ___ film was very funny."',
            cefrLevel: 'A1',
            explanation: 'First mention: "a film". Second mention (specific): "The film".',
            accepted: ['a, The', 'a / The', 'a, the', 'a / the']
          },
          {
            prompt: 'Fill in: "My neighbour has ___ dog and ___ cat."',
            cefrLevel: 'A1',
            explanation: '"A" is used before both consonant-sound nouns here.',
            accepted: ['a, a', 'a / a', 'a and a']
          }
        ]
      },
      {
        type: 'ERROR_CORRECTION', block: 'CONTROLLED_PRACTICE',
        questions: [
          {
            prompt: 'Correct the error: "Can I have an book from the shelf?"',
            cefrLevel: 'A1',
            explanation: '"Book" starts with a consonant /b/, so use "a".',
            accepted: ['Can I have a book from the shelf?', 'Can I have a book from the shelf']
          }
        ]
      },
      {
        type: 'FREE_PRODUCTION', block: 'FREE_PRODUCTION',
        questions: [
          {
            prompt: 'Write 3 sentences describing your room or home. Use a, an, and the correctly.',
            cefrLevel: 'A1',
            explanation: 'Example: "There is a desk near the window. An old lamp sits on the desk. The chair is very comfortable."'
          }
        ]
      },
      {
        type: 'MULTIPLE_CHOICE', block: 'CHECKPOINT',
        questions: [
          {
            prompt: '"___ Amazon is ___ famous river in South America."',
            cefrLevel: 'A1',
            explanation: '"The Amazon" uses "the" as a unique geographic name. "A famous river" = one example of many.',
            options: [
              { text: 'The / the', isCorrect: false },
              { text: 'The / a', isCorrect: true },
              { text: 'A / a', isCorrect: false }
            ]
          },
          {
            prompt: 'Which sentence uses articles correctly?',
            cefrLevel: 'A1',
            explanation: '"She bought a dress" is correct — first mention, one of many.',
            options: [
              { text: 'She bought the dress from the market.', isCorrect: false },
              { text: 'She bought a dress from a market.', isCorrect: true },
              { text: 'She bought an dress from a market.', isCorrect: false }
            ]
          }
        ]
      }
    ],
    sources: [
      { label: 'BC-ART', url: 'https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2-grammar/articles-a-an-the', publisher: 'British Council' },
      { label: 'CAM-ART', url: 'https://dictionary.cambridge.org/grammar/british-grammar/a-an-and-the', publisher: 'Cambridge' }
    ]
  }
}

async function main() {


  console.log('🌱 Seeding FluentPath Grammar Academy...')

  // Create courses for each CEFR level
  const levels: Array<{ level: CefrLevel; lessons: typeof A1_LESSONS }> = [
    { level: 'A1', lessons: A1_LESSONS as any },
    { level: 'A2', lessons: A2_LESSONS as any },
    { level: 'B1', lessons: B1_LESSONS as any },
    { level: 'B2', lessons: B2_LESSONS as any },
  ]

  for (const { level, lessons } of levels) {
    console.log(`  📚 Creating ${level} course with ${lessons.length} lessons...`)

    // Upsert Course
    const course = await prisma.grammarCourse.upsert({
      where: { slug: `${level.toLowerCase()}-grammar` },
      create: {
        cefrLevel: level,
        title: `${level} Grammar`,
        slug: `${level.toLowerCase()}-grammar`,
        description: `Complete ${level} grammar course covering all essential structures.`,
        orderIndex: ['A1', 'A2', 'B1', 'B2'].indexOf(level),
      },
      update: {}
    })

    // Create default module
    const existingModule = await prisma.grammarModule.findFirst({ where: { courseId: course.id } })
    const module = existingModule ?? await prisma.grammarModule.create({
      data: {
        courseId: course.id,
        title: `${level} Grammar Lessons`,
        orderIndex: 0
      }
    })

    // Seed lesson stubs
    for (const lessonData of lessons) {
      const slug = (lessonData as any).slug
      const pilotContent = PILOT_LESSON_CONTENT[slug]

      const existing = await prisma.grammarLesson.findUnique({ where: { slug } })
      if (existing) {
        console.log(`    ↷ Skipping existing: ${slug}`)
        continue
      }

      const lesson = await prisma.grammarLesson.create({
        data: {
          moduleId: module.id,
          cefrLevel: level,
          title: lessonData.title,
          slug,
          learningObjective: (lessonData as any).objective ?? `Master ${lessonData.title} at ${level} level.`,
          estimatedMinutes: pilotContent ? 20 : 15,
          orderIndex: lessonData.orderIndex,
          contentStatus: pilotContent ? 'PUBLISHED' : 'DRAFT',
        }
      })

      // If pilot content exists, seed full sections + exercises
      if (pilotContent) {
        // Sections
        for (let si = 0; si < pilotContent.sections.length; si++) {
          const s = pilotContent.sections[si]
          await prisma.lessonSection.create({
            data: {
              lessonId: lesson.id,
              type: s.type,
              title: s.title,
              content: s.content,
              orderIndex: si
            }
          })
        }

        // Exercises with questions
        for (let ei = 0; ei < pilotContent.exercises.length; ei++) {
          const ex = pilotContent.exercises[ei]
          const exerciseTemplate = await prisma.exerciseTemplate.create({
            data: {
              lessonId: lesson.id,
              type: ex.type,
              block: ex.block,
              orderIndex: ei,
              hint: ex.hint ?? null,
              isGraded: ex.block !== 'FREE_PRODUCTION'
            }
          })

          for (let qi = 0; qi < ex.questions.length; qi++) {
            const q = ex.questions[qi]
            const question = await prisma.question.create({
              data: {
                exerciseId: exerciseTemplate.id,
                prompt: q.prompt,
                cefrLevel: q.cefrLevel,
                explanation: q.explanation,
                orderIndex: qi
              }
            })

            // MC options
            if (q.options) {
              for (let oi = 0; oi < q.options.length; oi++) {
                await prisma.answerOption.create({
                  data: {
                    questionId: question.id,
                    text: q.options[oi].text,
                    isCorrect: q.options[oi].isCorrect,
                    orderIndex: oi
                  }
                })
              }
            }

            // Accepted answers
            if (q.accepted) {
              for (const ans of q.accepted) {
                await prisma.acceptableAnswer.create({
                  data: {
                    questionId: question.id,
                    answerText: ans,
                    caseSensitive: false
                  }
                })
              }
            }
          }
        }

        // Content sources
        for (const src of pilotContent.sources) {
          await prisma.contentSource.create({
            data: {
              lessonId: lesson.id,
              label: src.label,
              url: src.url,
              publisher: src.publisher,
              purpose: 'Grammar research and lesson validation',
              rightsStatus: 'REFERENCE_ONLY'
            }
          })
        }

        console.log(`    ✅ Pilot lesson seeded: ${slug}`)
      } else {
        console.log(`    📝 Stub lesson seeded: ${slug}`)
      }
    }
  }

  // Seed AI prompt versions
  await prisma.aiPromptVersion.upsert({
    where: { purpose: 'GRAMMAR_FEEDBACK' },
    create: {
      purpose: 'GRAMMAR_FEEDBACK',
      version: 1,
      active: true,
      prompt: `You are a helpful English grammar tutor for FluentPath, an A1-B2 English learning platform.
A learner has submitted a free-writing response to a grammar exercise.

LESSON: {{lessonTitle}}
CEFR LEVEL: {{cefrLevel}}
EXERCISE PROMPT: {{exercisePrompt}}
LEARNER ANSWER: {{learnerAnswer}}

Evaluate the learner's response and return ONLY a JSON object with these exact fields:
{
  "correctness": "correct" | "partially_correct" | "incorrect",
  "learnerAnswer": "the exact learner answer",
  "correctedAnswer": "corrected version or null if correct",
  "errorCategory": "TENSE | AGREEMENT | WORD_ORDER | ARTICLE | PREPOSITION | SPELLING | VOCABULARY | null",
  "cefrLevel": "{{cefrLevel}}",
  "explanation": "short, encouraging explanation in plain language (max 2 sentences)",
  "rule": "the grammar rule being tested",
  "originalExample": "one original example sentence using the correct form",
  "mistakeBankAction": true | false,
  "confidence": 0.0 to 1.0
}

Rules:
- Never reveal answers to diagnostic or graded questions.
- Keep explanations encouraging and appropriate to ${'{cefrLevel}'} level.
- If the answer is partially correct, acknowledge what is right first.
- Return ONLY valid JSON, no extra text.`
    },
    update: {}
  })

  await prisma.aiPromptVersion.upsert({
    where: { purpose: 'TUTOR_RESPONSE' },
    create: {
      purpose: 'TUTOR_RESPONSE',
      version: 1,
      active: true,
      prompt: `You are "Alex", a friendly English tutor for FluentPath learners (A1-B2).
Context: The learner is studying {{lessonTitle}} at {{cefrLevel}} level.
Current activity: {{activityType}}
IS_GRADED_TEST: {{isGradedTest}}

If IS_GRADED_TEST is true, you MUST NOT provide or hint at answers to exercises.
You may only offer encouragement, explain concepts in general terms, or redirect.

Learner question: {{question}}

Respond in plain language, appropriate to {{cefrLevel}}, in 2-4 sentences.
Be warm, encouraging and clear. If using Arabic or French support, add a brief translation.`
    },
    update: {}
  })

  console.log('\n✅ Seed complete! 120 lesson stubs + 5 full A1 pilot lessons created.')
  await seedPhase4(prisma)
  await seedPhase5(prisma)
  await seedPhase6(prisma)
  await seedPhase7(prisma)
  await seedPhase8(prisma)
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
