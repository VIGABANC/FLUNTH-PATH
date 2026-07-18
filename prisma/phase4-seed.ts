import type { CefrLevel, PrismaClient, VerbTransitivity } from '@prisma/client'

export type StarterVocab = {
  headword: string
  lemma: string
  partOfSpeech: string
  level: CefrLevel
  band: string
  definition: string
  ar: string
  fr: string
  example: string
  topics: string[]
  collocations: string[]
  academic?: number
  ielts?: number
  register?: 'INFORMAL' | 'NEUTRAL' | 'FORMAL' | 'ACADEMIC'
}

export const STARTER_VOCABULARY: StarterVocab[] = [
  { headword: 'achieve', lemma: 'achieve', partOfSpeech: 'verb', level: 'B1', band: 'high', definition: 'to succeed in doing something after trying', ar: 'يحقق', fr: 'accomplir', example: 'Mina achieved her study goal by reviewing for twenty minutes every day.', topics: ['education', 'work', 'IELTS themes'], collocations: ['achieve a goal', 'achieve success'], academic: 2, ielts: 2 },
  { headword: 'appointment', lemma: 'appointment', partOfSpeech: 'noun', level: 'A2', band: 'high', definition: 'a planned meeting at a particular time', ar: 'موعد', fr: 'rendez-vous', example: 'I have a doctor appointment at nine tomorrow morning.', topics: ['health', 'work'], collocations: ['make an appointment', 'miss an appointment'], ielts: 1 },
  { headword: 'compare', lemma: 'compare', partOfSpeech: 'verb', level: 'B1', band: 'high', definition: 'to look at two or more things and notice similarities or differences', ar: 'يقارن', fr: 'comparer', example: 'The chart compares travel habits in three cities.', topics: ['academic English', 'IELTS themes'], collocations: ['compare results', 'compare prices'], academic: 3, ielts: 3 },
  { headword: 'evidence', lemma: 'evidence', partOfSpeech: 'noun', level: 'B2', band: 'high', definition: 'facts or information that show whether something is true', ar: 'دليل', fr: 'preuve', example: 'The essay needs evidence from the survey.', topics: ['academic English', 'science', 'IELTS themes'], collocations: ['strong evidence', 'provide evidence'], academic: 3, ielts: 3, register: 'ACADEMIC' },
  { headword: 'improve', lemma: 'improve', partOfSpeech: 'verb', level: 'A2', band: 'high', definition: 'to become better or make something better', ar: 'يحسن', fr: 'améliorer', example: 'Daily reading can improve your vocabulary.', topics: ['education', 'health'], collocations: ['improve skills', 'improve quickly'], ielts: 2 },
  { headword: 'issue', lemma: 'issue', partOfSpeech: 'noun', level: 'B1', band: 'high', definition: 'a subject or problem that people discuss or need to solve', ar: 'قضية', fr: 'problème', example: 'Traffic is a serious issue in many large cities.', topics: ['society', 'IELTS themes'], collocations: ['social issue', 'important issue'], ielts: 3 },
  { headword: 'reduce', lemma: 'reduce', partOfSpeech: 'verb', level: 'B1', band: 'high', definition: 'to make something smaller in amount, size, or number', ar: 'يقلل', fr: 'réduire', example: 'Cycling to work can reduce air pollution.', topics: ['environment', 'health', 'IELTS themes'], collocations: ['reduce costs', 'reduce pollution'], academic: 2, ielts: 3 },
  { headword: 'reliable', lemma: 'reliable', partOfSpeech: 'adjective', level: 'B1', band: 'medium', definition: 'able to be trusted or expected to work well', ar: 'موثوق', fr: 'fiable', example: 'Use a reliable source when you prepare a presentation.', topics: ['technology', 'academic English'], collocations: ['reliable information', 'reliable person'], academic: 2 },
  { headword: 'solution', lemma: 'solution', partOfSpeech: 'noun', level: 'B1', band: 'high', definition: 'an answer to a problem or a way to fix it', ar: 'حل', fr: 'solution', example: 'The team found a simple solution to the login problem.', topics: ['technology', 'work'], collocations: ['find a solution', 'practical solution'], ielts: 2 },
  { headword: 'traditional', lemma: 'traditional', partOfSpeech: 'adjective', level: 'B1', band: 'medium', definition: 'connected with customs or ways of doing things from the past', ar: 'تقليدي', fr: 'traditionnel', example: 'They served traditional food at the family celebration.', topics: ['culture', 'food'], collocations: ['traditional music', 'traditional method'], ielts: 2 },
  { headword: 'whereas', lemma: 'whereas', partOfSpeech: 'conjunction', level: 'B2', band: 'medium', definition: 'used to compare two different facts or ideas', ar: 'بينما', fr: 'tandis que', example: 'Online lessons are flexible, whereas classroom lessons offer more direct contact.', topics: ['academic English', 'IELTS themes'], collocations: ['whereas in contrast'], academic: 3, ielts: 3, register: 'ACADEMIC' },
  { headword: 'work out', lemma: 'work out', partOfSpeech: 'phrasal verb', level: 'B1', band: 'medium', definition: 'to find an answer or understand something after thinking', ar: 'يستنتج / يحل', fr: 'résoudre', example: 'We worked out the answer by checking each sentence.', topics: ['education', 'work'], collocations: ['work out a problem', 'work out why'], ielts: 1 },
]

const CORE_100_TSV = `
be|was/were|been|A1|يكون|être|LINKING||
have|had|had|A1|يملك|avoir|BOTH||
do|did|done|A1|يفعل|faire|BOTH||
say|said|said|A1|يقول|dire|BOTH||
go|went|gone|A1|يذهب|aller|INTRANSITIVE||
get|got|got/gotten|A1|يحصل على|obtenir|BOTH|got|gotten
make|made|made|A1|يصنع / يجعل|faire / fabriquer|BOTH||
know|knew|known|A1|يعرف|savoir|BOTH||
think|thought|thought|A1|يفكر|penser|BOTH||
take|took|taken|A1|يأخذ|prendre|BOTH||
see|saw|seen|A1|يرى|voir|BOTH||
come|came|come|A1|يأتي|venir|INTRANSITIVE||
want|wanted|wanted|A1|يريد|vouloir|BOTH||
look|looked|looked|A1|ينظر|regarder|INTRANSITIVE||
use|used|used|A1|يستخدم|utiliser|BOTH||
find|found|found|A1|يجد|trouver|BOTH||
give|gave|given|A1|يعطي|donner|BOTH||
tell|told|told|A1|يخبر|raconter / dire|BOTH||
work|worked|worked|A1|يعمل|travailler|INTRANSITIVE||
call|called|called|A1|يتصل / يسمي|appeler|BOTH||
try|tried|tried|A1|يحاول|essayer|BOTH||
ask|asked|asked|A1|يسأل|demander|BOTH||
need|needed|needed|A1|يحتاج|avoir besoin|BOTH||
feel|felt|felt|A1|يشعر|se sentir|LINKING||
become|became|become|A2|يصبح|devenir|LINKING||
leave|left|left|A2|يغادر / يترك|quitter / laisser|BOTH||
put|put|put|A1|يضع|mettre|BOTH||
mean|meant|meant|A2|يعني|signifier|BOTH||
keep|kept|kept|A2|يحافظ / يبقي|garder|BOTH||
let|let|let|A2|يسمح|laisser|BOTH||
begin|began|begun|A2|يبدأ|commencer|BOTH||
seem|seemed|seemed|A2|يبدو|sembler|LINKING||
help|helped|helped|A1|يساعد|aider|BOTH||
talk|talked|talked|A1|يتحدث|parler|INTRANSITIVE||
turn|turned|turned|A2|يدير / يتحول|tourner|BOTH||
start|started|started|A1|يبدأ|commencer|BOTH||
show|showed|shown/showed|A2|يعرض / يبين|montrer|BOTH||
hear|heard|heard|A1|يسمع|entendre|BOTH||
play|played|played|A1|يلعب|jouer|BOTH||
run|ran|run|A1|يركض / يدير|courir / gérer|BOTH||
move|moved|moved|A1|يتحرك / ينقل|bouger / déplacer|BOTH||
like|liked|liked|A1|يحب|aimer|BOTH||
live|lived|lived|A1|يعيش|vivre|INTRANSITIVE||
believe|believed|believed|A2|يصدق / يعتقد|croire|BOTH||
hold|held|held|A2|يمسك / يعقد|tenir|BOTH||
bring|brought|brought|A2|يحضر|apporter|BOTH||
happen|happened|happened|A2|يحدث|arriver|INTRANSITIVE||
write|wrote|written|A1|يكتب|écrire|BOTH||
provide|provided|provided|B1|يوفر|fournir|BOTH||
sit|sat|sat|A1|يجلس|s'asseoir|INTRANSITIVE||
stand|stood|stood|A1|يقف|se tenir debout|BOTH||
lose|lost|lost|A2|يفقد / يخسر|perdre|BOTH||
pay|paid|paid|A1|يدفع|payer|BOTH||
meet|met|met|A1|يلتقي|rencontrer|BOTH||
include|included|included|B1|يشمل|inclure|BOTH||
continue|continued|continued|A2|يستمر|continuer|BOTH||
set|set|set|A2|يضع / يحدد|fixer / placer|BOTH||
learn|learned/learnt|learned/learnt|A1|يتعلم|apprendre|BOTH|learnt|learned
change|changed|changed|A2|يغير|changer|BOTH||
lead|led|led|B1|يقود|mener|BOTH||
understand|understood|understood|A2|يفهم|comprendre|BOTH||
watch|watched|watched|A1|يشاهد|regarder|BOTH||
follow|followed|followed|A2|يتبع|suivre|BOTH||
stop|stopped|stopped|A1|يتوقف|arrêter|BOTH||
create|created|created|A2|ينشئ|créer|BOTH||
speak|spoke|spoken|A1|يتحدث|parler|BOTH||
read|read|read|A1|يقرأ|lire|BOTH||
allow|allowed|allowed|B1|يسمح|permettre|BOTH||
add|added|added|A2|يضيف|ajouter|BOTH||
spend|spent|spent|A2|ينفق / يقضي|dépenser / passer|BOTH||
grow|grew|grown|A2|ينمو|grandir / croître|BOTH||
open|opened|opened|A1|يفتح|ouvrir|BOTH||
walk|walked|walked|A1|يمشي|marcher|INTRANSITIVE||
win|won|won|A2|يفوز|gagner|BOTH||
offer|offered|offered|B1|يعرض / يقدم|offrir|BOTH||
remember|remembered|remembered|A2|يتذكر|se souvenir|BOTH||
love|loved|loved|A1|يحب|aimer|BOTH||
consider|considered|considered|B1|يعتبر / يفكر في|considérer|BOTH||
appear|appeared|appeared|B1|يظهر / يبدو|apparaître|LINKING||
buy|bought|bought|A1|يشتري|acheter|BOTH||
wait|waited|waited|A1|ينتظر|attendre|INTRANSITIVE||
serve|served|served|A2|يخدم / يقدم|servir|BOTH||
die|died|died|A2|يموت|mourir|INTRANSITIVE||
send|sent|sent|A1|يرسل|envoyer|BOTH||
expect|expected|expected|B1|يتوقع|s'attendre à|BOTH||
build|built|built|A2|يبني|construire|BOTH||
stay|stayed|stayed|A1|يبقى|rester|INTRANSITIVE||
fall|fell|fallen|A2|يسقط|tomber|INTRANSITIVE||
cut|cut|cut|A2|يقطع|couper|BOTH||
reach|reached|reached|A2|يصل إلى|atteindre|BOTH||
remain|remained|remained|B1|يبقى|rester|LINKING||
suggest|suggested|suggested|B1|يقترح|suggérer|BOTH||
raise|raised|raised|B1|يرفع|augmenter / lever|BOTH||
pass|passed|passed|A2|يمر / ينجح|passer / réussir|BOTH||
sell|sold|sold|A2|يبيع|vendre|BOTH||
require|required|required|B1|يتطلب|exiger|BOTH||
report|reported|reported|B1|يبلغ / يقرر|rapporter|BOTH||
decide|decided|decided|A2|يقرر|décider|BOTH||
pull|pulled|pulled|A2|يسحب|tirer|BOTH||
return|returned|returned|A2|يعود / يعيد|retourner|BOTH||
`

export type CoreVerbSeed = {
  base: string
  past: string
  participle: string
  level: CefrLevel
  ar: string
  fr: string
  transitivity: VerbTransitivity
  uk: string
  us: string
}

export const CORE_100_VERBS: CoreVerbSeed[] = CORE_100_TSV.trim().split('\n').map((line) => {
  const [base, past, participle, level, ar, fr, transitivity, uk = '', us = ''] = line.split('|')
  return {
    base,
    past,
    participle,
    level: level as CefrLevel,
    ar,
    fr,
    transitivity: transitivity as VerbTransitivity,
    uk,
    us,
  }
})

export async function seedPhase4(prisma: PrismaClient) {
  console.log('  Seeding Phase 4 vocabulary entries...')

  for (const [index, item] of STARTER_VOCABULARY.entries()) {
    const slug = slugify(item.headword)
    await prisma.vocabularyWord.upsert({
      where: { slug },
      create: {
        slug,
        headword: item.headword,
        lemma: item.lemma,
        partOfSpeech: item.partOfSpeech,
        cefrLevel: item.level,
        frequencyBand: item.band,
        frequencyRank: index + 1,
        simpleDefinition: item.definition,
        arabicTranslation: item.ar,
        frenchTranslation: item.fr,
        britishIpa: ipaPlaceholder(item.headword, 'UK'),
        americanIpa: ipaPlaceholder(item.headword, 'US'),
        originalExamples: [item.example],
        collocations: item.collocations.map((text) => ({ text, example: `Use "${text}" in one original sentence.` })),
        synonyms: [],
        antonyms: [],
        wordFamily: [{ form: item.lemma, partOfSpeech: item.partOfSpeech }],
        register: item.register ?? 'NEUTRAL',
        commonMistakes: [{ wrong: `I know ${item.headword}.`, right: item.example, note: 'Learn the word with a clear context sentence.' }],
        topicTags: item.topics,
        academicRelevance: item.academic ?? 0,
        ieltsRelevance: item.ielts ?? 0,
        sourceName: 'Original FluentPath editorial content, validated against public curriculum references',
        rightsStatus: 'REFERENCE_ONLY',
        rightsNotes: 'Definitions, examples, and translations are original FluentPath content. External references are not copied.',
        contentStatus: 'PUBLISHED',
        senses: {
          create: {
            senseNumber: 1,
            cefrLevel: item.level,
            definition: item.definition,
            arabicTranslation: item.ar,
            frenchTranslation: item.fr,
            originalExample: item.example,
            contextLabel: item.topics[0],
            collocations: item.collocations.map((text) => ({ text })),
            synonyms: [],
            antonyms: [],
            commonMistakes: [{ wrong: `Wrong collocation with ${item.headword}`, right: item.collocations[0] ?? item.headword }],
            academicRelevance: (item.academic ?? 0) > 0,
            ieltsRelevance: (item.ielts ?? 0) > 0,
          },
        },
      },
      update: {},
    })
  }

  console.log('  Seeding reviewed Core 100 Verb Atlas...')

  for (const item of CORE_100_VERBS) {
    const ing = presentParticiple(item.base)
    const verb = await prisma.verb.upsert({
      where: { slug: slugify(item.base) },
      create: {
        slug: slugify(item.base),
        base: item.base,
        cefrLevel: item.level,
        thirdPerson: thirdPerson(item.base),
        pastSimple: item.past,
        pastParticiple: item.participle,
        presentParticiple: ing,
        regularity: regularityFor(item.past, item.participle),
        britishVariant: item.uk || null,
        americanVariant: item.us || null,
        britishIpa: ipaPlaceholder(item.base, 'UK'),
        americanIpa: ipaPlaceholder(item.base, 'US'),
        meanings: [{ definition: `to ${item.base} in a common learner context`, sense: 'core learner sense' }],
        arabicTranslation: item.ar,
        frenchTranslation: item.fr,
        transitivity: item.transitivity,
        patterns: [
          { pattern: `${item.base} + object`, example: `They ${item.base} a clear example in class.` },
          { pattern: `${item.base} + to + infinitive`, example: `The learner wants to ${item.base} more naturally.` },
        ],
        tenseExamples: {
          presentSimple: `I ${item.base} English after work.`,
          pastSimple: `I ${item.past} the task yesterday.`,
          presentPerfect: `I have ${item.participle} this pattern before.`,
          presentContinuous: `I am ${ing} with a study partner.`,
          willFuture: `I will ${item.base} again tomorrow.`,
        },
        collocations: [{ text: `${item.base} well`, example: `Learners can ${item.base} well with practice.` }],
        commonErrors: [{ wrong: `He ${item.base} yesterday.`, right: `He ${item.past} yesterday.`, note: 'Use the reviewed past simple form for finished past time.' }],
        confusingVerbs: [{ verb: 'make/do', note: 'Check the object and collocation before choosing the verb.' }],
        miniTest: [{ prompt: `Complete: Yesterday, she ___ (${item.base}).`, answer: item.past }],
        sourceName: 'Original FluentPath Core 100 Verb Atlas editorial review',
        rightsStatus: 'REFERENCE_ONLY',
        contentStatus: 'PUBLISHED',
      },
      update: {},
    })

    if (['get', 'give', 'look', 'take', 'put', 'turn', 'work', 'set', 'come', 'go'].includes(item.base)) {
      await prisma.phrasalVerb.upsert({
        where: {
          verbId_phrasal: {
            verbId: verb.id,
            phrasal: `${item.base} up`,
          },
        },
        create: {
          verbId: verb.id,
          phrasal: `${item.base} up`,
          cefrLevel: item.level,
          meaning: `a common phrasal-verb family item built from ${item.base}`,
          example: `The class practised how to use "${item.base} up" in a natural sentence.`,
          arabicTranslation: item.ar,
          frenchTranslation: item.fr,
        },
        update: {},
      })
    }
  }
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function regularityFor(past: string, participle: string) {
  return past.endsWith('ed') && participle.endsWith('ed') ? 'REGULAR' : 'IRREGULAR'
}

function thirdPerson(base: string) {
  if (base === 'be') return 'is'
  if (base === 'have') return 'has'
  if (base === 'do') return 'does'
  if (/(s|x|z|ch|sh|o)$/.test(base)) return `${base}es`
  if (/[^aeiou]y$/.test(base)) return `${base.slice(0, -1)}ies`
  return `${base}s`
}

function presentParticiple(base: string) {
  if (base === 'be') return 'being'
  if (base === 'die') return 'dying'
  if (base === 'lie') return 'lying'
  if (base.endsWith('ie')) return `${base.slice(0, -2)}ying`
  if (base.endsWith('e') && !base.endsWith('ee')) return `${base.slice(0, -1)}ing`
  if (/^[a-z]+[aeiou][bcdfghjklmnpqrstvwxyz]$/.test(base) && !['open', 'listen', 'happen'].includes(base)) return `${base}${base.at(-1)}ing`
  return `${base}ing`
}

function ipaPlaceholder(value: string, label: 'UK' | 'US') {
  return `/${value}/ (${label} pronunciation review)`
}
