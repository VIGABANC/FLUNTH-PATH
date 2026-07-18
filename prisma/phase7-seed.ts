import { PrismaClient, CefrLevel, ListeningQuestionType, SpeakingMode } from '@prisma/client'

const levels: CefrLevel[] = ['A1', 'A2', 'B1', 'B2']

type ListeningSeedQuestion = {
  type: ListeningQuestionType
  prompt: string
  options: unknown
  answerKey: unknown
  wordLimit?: number
}

type ListeningSeed = {
  slug: string
  level: CefrLevel
  title: string
  topic: string
  setting: string
  accent: string
  region: string
  speakers: string[]
  transcript: string
  ieltsSection?: number
  segments: Array<[speakerLabel: string, startMs: number, endMs: number, text: string]>
  questions: ListeningSeedQuestion[]
}

export const PHASE7_LISTENING_SEEDS: ListeningSeed[] = [
  {
    slug: 'a1-cafe-order',
    level: 'A1' as CefrLevel,
    title: 'At the cafe',
    topic: 'Food and drink',
    setting: 'Small cafe counter',
    accent: 'British English',
    region: 'GB',
    speakers: ['Server', 'Customer'],
    transcript: 'Server: Good morning. What would you like? Customer: A tea and a cheese sandwich, please. Server: Eat in or take away? Customer: Take away, please.',
    segments: [
      ['Server', 0, 2800, 'Good morning. What would you like?'],
      ['Customer', 2800, 6800, 'A tea and a cheese sandwich, please.'],
      ['Server', 6800, 9600, 'Eat in or take away?'],
      ['Customer', 9600, 12500, 'Take away, please.'],
    ],
    questions: [
      { type: 'MULTIPLE_CHOICE' as ListeningQuestionType, prompt: 'What does the customer order?', options: [{ label: 'Coffee and cake', value: 'coffee' }, { label: 'Tea and a cheese sandwich', value: 'tea sandwich' }, { label: 'Juice and salad', value: 'juice' }], answerKey: { kind: 'single', value: 'tea sandwich', accepted: ['tea and a cheese sandwich'] } },
      { type: 'MISSING_WORDS' as ListeningQuestionType, prompt: 'Complete: Eat in or ___ away?', options: { blankCount: 1 }, answerKey: { kind: 'ordered_blanks', value: ['take'] } },
    ],
  },
  {
    slug: 'a2-train-announcement',
    level: 'A2' as CefrLevel,
    title: 'Platform change',
    topic: 'Travel',
    setting: 'Train station',
    accent: 'American English',
    region: 'US',
    speakers: ['Announcer', 'Traveller'],
    transcript: 'Announcer: The 9:20 train to Brighton now leaves from platform six. Traveller: Platform six? That is across the bridge. Announcer: Please allow extra time because the lift is out of service.',
    segments: [
      ['Announcer', 0, 5000, 'The 9:20 train to Brighton now leaves from platform six.'],
      ['Traveller', 5000, 8200, 'Platform six? That is across the bridge.'],
      ['Announcer', 8200, 14500, 'Please allow extra time because the lift is out of service.'],
    ],
    questions: [
      { type: 'FORM_COMPLETION' as ListeningQuestionType, prompt: 'Train time: ___', options: { blankCount: 1 }, answerKey: { kind: 'ordered_blanks', value: ['9:20'], variants: { '0': ['nine twenty', '9.20'] } }, wordLimit: 2 },
      { type: 'TRUE_FALSE_NOT_GIVEN' as ListeningQuestionType, prompt: 'The lift is working normally.', options: [{ label: 'True', value: 'true' }, { label: 'False', value: 'false' }, { label: 'Not given', value: 'not_given' }], answerKey: { kind: 'true_false_not_given', value: 'false' } },
    ],
  },
  {
    slug: 'b1-project-meeting',
    level: 'B1' as CefrLevel,
    title: 'Project meeting notes',
    topic: 'Work',
    setting: 'Office meeting',
    accent: 'British and American English',
    region: 'GB/US',
    speakers: ['Maya', 'Leo', 'Priya'],
    transcript: 'Maya: Let us move the client demo to Thursday. Leo: I can prepare the slides, but I need the figures by Tuesday afternoon. Priya: I will send the figures and book room 4B.',
    segments: [
      ['Maya', 0, 4200, 'Let us move the client demo to Thursday.'],
      ['Leo', 4200, 9800, 'I can prepare the slides, but I need the figures by Tuesday afternoon.'],
      ['Priya', 9800, 14200, 'I will send the figures and book room 4B.'],
    ],
    questions: [
      { type: 'SPEAKER_MATCHING' as ListeningQuestionType, prompt: 'Match the speaker to the task.', options: [{ label: 'Maya: move demo', value: 'Maya=move demo' }, { label: 'Leo: prepare slides', value: 'Leo=prepare slides' }, { label: 'Priya: book room', value: 'Priya=book room' }], answerKey: { kind: 'single', value: 'Leo=prepare slides' } },
      { type: 'NOTE_COMPLETION' as ListeningQuestionType, prompt: 'Room: ___', options: { blankCount: 1 }, answerKey: { kind: 'ordered_blanks', value: ['4B'], variants: { '0': ['four b', 'room 4B'] } }, wordLimit: 2 },
    ],
  },
  {
    slug: 'b2-ielts-city-gardens',
    level: 'B2' as CefrLevel,
    title: 'IELTS Section 4: City gardens',
    topic: 'Urban environment',
    setting: 'University lecture',
    accent: 'British English',
    region: 'GB',
    speakers: ['Lecturer'],
    ieltsSection: 4,
    transcript: 'Lecturer: Community gardens are often described as environmental projects, but their social value is just as important. In one survey, residents reported stronger neighbourhood trust after six months of shared planting.',
    segments: [
      ['Lecturer', 0, 7400, 'Community gardens are often described as environmental projects, but their social value is just as important.'],
      ['Lecturer', 7400, 15100, 'In one survey, residents reported stronger neighbourhood trust after six months of shared planting.'],
    ],
    questions: [
      { type: 'SENTENCE_COMPLETION' as ListeningQuestionType, prompt: 'Their ___ value is just as important.', options: { blankCount: 1 }, answerKey: { kind: 'ordered_blanks', value: ['social'] }, wordLimit: 1 },
      { type: 'MULTIPLE_CHOICE' as ListeningQuestionType, prompt: 'What improved after six months?', options: [{ label: 'Neighbourhood trust', value: 'trust' }, { label: 'House prices', value: 'prices' }, { label: 'Traffic safety', value: 'traffic' }], answerKey: { kind: 'single', value: 'trust', accepted: ['neighbourhood trust', 'neighborhood trust'] } },
    ],
  },
]

const speakingSeeds: Array<{ slug: string; level: CefrLevel; mode: SpeakingMode; title: string; prompt: string; seconds: number; rubricMode?: string; imageUrl?: string }> = [
  { slug: 'read-aloud-a1-notice', level: 'A1', mode: 'READ_ALOUD', title: 'Read aloud: short notice', prompt: 'Read this notice clearly: The library opens at nine o clock and closes at five.', seconds: 45 },
  { slug: 'repeat-after-speaker-a1-directions', level: 'A1', mode: 'REPEAT_AFTER_SPEAKER', title: 'Repeat: simple directions', prompt: 'Listen to the model sentence, then repeat it: Turn left at the bank and walk for two minutes.', seconds: 45 },
  { slug: 'shadowing-a2-weekend-plan', level: 'A2', mode: 'SHADOWING', title: 'Shadowing: weekend plan', prompt: 'Shadow the short model about making plans for Saturday afternoon.', seconds: 60 },
  { slug: 'describe-image-a2-market', level: 'A2', mode: 'DESCRIBE_IMAGE', title: 'Describe an image: street market', prompt: 'Describe a busy street market. Mention people, objects, colours and actions.', seconds: 75, imageUrl: 'https://images.unsplash.com/photo-1513125370-3460ebe3401b?auto=format&fit=crop&w=1200&q=80' },
  { slug: 'daily-question-b1-routine', level: 'B1', mode: 'DAILY_QUESTION', title: 'Daily question: routines', prompt: 'What part of your daily routine would you like to improve, and why?', seconds: 90 },
  { slug: 'role-play-b1-hotel', level: 'B1', mode: 'ROLE_PLAY', title: 'Role play: hotel problem', prompt: 'You are at a hotel reception. Explain that your room is noisy and ask for a solution.', seconds: 120 },
  { slug: 'one-minute-b1-technology', level: 'B1', mode: 'ONE_MINUTE_CHALLENGE', title: 'One-minute challenge: technology', prompt: 'Speak for one minute about a technology you use every day.', seconds: 60 },
  { slug: 'ielts-part-1-home', level: 'B1', mode: 'IELTS_PART_1', title: 'IELTS Speaking Part 1: home', prompt: 'Answer these Part 1 questions: Where do you live? What do you like about your home? Would you like to move?', seconds: 120, rubricMode: 'ielts_practice' },
  { slug: 'ielts-part-2-advice', level: 'B2', mode: 'IELTS_PART_2', title: 'IELTS Speaking Part 2: advice', prompt: 'Describe a piece of advice that helped you. You should say who gave it, what it was, why you needed it and explain how it helped you.', seconds: 120, rubricMode: 'ielts_practice' },
  { slug: 'ielts-part-3-learning', level: 'B2', mode: 'IELTS_PART_3', title: 'IELTS Speaking Part 3: learning', prompt: 'Discuss how adults learn differently from children and whether technology has changed education.', seconds: 180, rubricMode: 'ielts_practice' },
  { slug: 'full-simulation-b2-study-work', level: 'B2', mode: 'FULL_SIMULATION', title: 'Full simulation: study and work', prompt: 'Complete a short simulated interview covering daily life, a long turn and abstract follow-up questions about work and study.', seconds: 300, rubricMode: 'ielts_practice' },
]

export async function seedPhase7(prisma: PrismaClient) {
  console.log('Seeding Phase 7 Listening Lab and Speaking Studio...')

  for (let i = 0; i < PHASE7_LISTENING_SEEDS.length; i++) {
    const seed = PHASE7_LISTENING_SEEDS[i]
    const objectPath = `phase7/listening/${seed.slug}.wav`
    const asset = await prisma.audioAsset.upsert({
      where: { objectPath },
      update: {
        mimeType: 'audio/wav',
        durationMs: seed.segments.at(-1)?.[2] ?? 15000,
        rightsSummary: 'Original FluentPath script with privately stored licensed TTS or studio voice audio.',
        voiceAccent: seed.accent,
        voiceRegion: seed.region,
        speakerCount: seed.speakers.length,
        sourceMetadata: { createdFor: 'FluentPath Phase 7', doNotScrapeExternalLessons: true, expectedLocalAsset: `prisma/seed-assets/listening/${seed.slug}.wav` },
      },
      create: {
        bucket: 'listening-audio',
        objectPath,
        accessLevel: 'PRIVATE_LEARNING',
        mimeType: 'audio/wav',
        durationMs: seed.segments.at(-1)?.[2] ?? 15000,
        rightsStatus: 'LICENSED',
        rightsSummary: 'Original FluentPath script with privately stored licensed TTS or studio voice audio.',
        voiceAccent: seed.accent,
        voiceRegion: seed.region,
        speakerCount: seed.speakers.length,
        sourceMetadata: { createdFor: 'FluentPath Phase 7', doNotScrapeExternalLessons: true, expectedLocalAsset: `prisma/seed-assets/listening/${seed.slug}.wav` },
      },
    })

    const activity = await prisma.listeningActivity.upsert({
      where: { slug: seed.slug },
      update: { status: 'PUBLISHED' },
      create: {
        slug: seed.slug,
        cefrLevel: seed.level,
        title: seed.title,
        description: `Original ${seed.level} listening practice for ${seed.topic.toLowerCase()}.`,
        topic: seed.topic,
        setting: seed.setting,
        objectives: [`Understand ${seed.level} spoken English`, 'Use transcript evidence after listening'],
        isIeltsStyle: !!seed.ieltsSection,
        ieltsSection: seed.ieltsSection,
        status: 'PUBLISHED',
        orderIndex: i,
        publishedAt: new Date(),
      },
    })

    await prisma.listeningActivityVersion.deleteMany({ where: { activityId: activity.id } })
    await prisma.audioAsset.deleteMany({ where: { objectPath: `phase7/listening/${seed.slug}.mp3` } })
    const version = await prisma.listeningActivityVersion.create({
      data: {
        activityId: activity.id,
        version: 1,
        status: 'PUBLISHED',
        audioAssetId: asset.id,
        durationMs: seed.segments.at(-1)?.[2] ?? 15000,
        transcript: seed.transcript,
        speakerMetadata: { count: seed.speakers.length, speakers: seed.speakers, accent: seed.accent },
        sourceRecords: { rights: 'Original FluentPath content. External references used only for task design validation.' },
      },
    })

    await prisma.transcriptSegment.createMany({
      data: seed.segments.map(([speakerLabel, startMs, endMs, text], orderIndex) => ({
        audioAssetId: asset.id,
        listeningVersionId: version.id,
        speakerLabel: String(speakerLabel),
        startMs: Number(startMs),
        endMs: Number(endMs),
        text: String(text),
        orderIndex,
      })),
    })

    await prisma.listeningQuestion.createMany({
      data: seed.questions.map((question, orderIndex) => ({
        versionId: version.id,
        type: question.type,
        prompt: question.prompt,
        options: question.options as any,
        answerKey: question.answerKey as any,
        points: 1,
        wordLimit: question.wordLimit ?? null,
        explanation: 'Use the transcript segment as evidence after you answer.',
        orderIndex,
      })),
    })
  }

  for (let i = 0; i < speakingSeeds.length; i++) {
    const seed = speakingSeeds[i]
    const task = await prisma.speakingTask.upsert({
      where: { slug: seed.slug },
      update: { status: 'PUBLISHED' },
      create: {
        slug: seed.slug,
        cefrLevel: seed.level,
        mode: seed.mode,
        title: seed.title,
        summary: `${seed.level} ${seed.mode.toLowerCase().replaceAll('_', ' ')} practice with private recording and feedback.`,
        status: 'PUBLISHED',
        orderIndex: i,
      },
    })

    await prisma.speakingTaskVersion.deleteMany({ where: { taskId: task.id } })
    await prisma.speakingTaskVersion.create({
      data: {
        taskId: task.id,
        version: 1,
        status: 'PUBLISHED',
        prompt: seed.prompt,
        preparationSeconds: seed.mode === 'IELTS_PART_2' ? 60 : 0,
        responseSeconds: seed.seconds,
        imageUrl: seed.imageUrl,
        rubricMode: seed.rubricMode ?? 'cefr_practice',
        relatedLessonIds: levels.includes(seed.level) ? [`${seed.level.toLowerCase()}-speaking-core`] : [],
        sourceRecords: { rights: 'Original FluentPath task. IELTS labels are unofficial practice only.' },
      },
    })
  }

  await prisma.aiPromptVersion.upsert({
    where: { purpose: 'SPEAKING_FEEDBACK' },
    create: {
      purpose: 'SPEAKING_FEEDBACK',
      version: 1,
      active: true,
      prompt: 'Return Zod-valid speaking feedback. Do not assess pronunciation unless audio was analysed. Do not penalise valid accents; assess intelligibility separately.',
    },
    update: {},
  })
}
