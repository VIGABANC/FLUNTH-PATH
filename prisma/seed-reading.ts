import { config } from 'dotenv'
config({ path: '.env.local' })
import { PrismaClient, CefrLevel, ExerciseType } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const adapter = new PrismaPg(process.env.DATABASE_URL!)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding Reading Passages...')

  // Clear existing
  await prisma.readingPassage.deleteMany()

  // ── A1 Passage ─────────────────────────────────────────────────────────────
  const a1Passage = await prisma.readingPassage.create({
    data: {
      cefrLevel: CefrLevel.A1,
      title: 'A Day at the Park',
      slug: 'a-day-at-the-park',
      content: `The park is very big and green. I go to the park on Saturday. I play with my dog. His name is Max. Max is a small brown dog. We run on the grass. Many people are at the park. Children play on the swings. Some people read books under the trees. It is a sunny day. I feel happy.`,
      wordCount: 52,
      genre: 'Narrative',
      topic: 'Daily Life',
      estimatedMinutes: 2,
      learningObjectives: ['Understand basic descriptions', 'Identify common activities'],
      status: 'PUBLISHED',
      rightsStatus: 'Original FluentPath content',
    }
  })

  await prisma.readingQuestion.create({
    data: {
      passageId: a1Passage.id,
      type: ExerciseType.MULTIPLE_CHOICE,
      question: 'When does the person go to the park?',
      explanation: 'The text says: "I go to the park on Saturday."',
      targetSkill: 'Detail',
      cefrLevel: CefrLevel.A1,
      orderIndex: 0,
      options: {
        create: [
          { text: 'On Sunday',   isCorrect: false, orderIndex: 0 },
          { text: 'On Saturday', isCorrect: true,  orderIndex: 1 },
          { text: 'Every day',   isCorrect: false, orderIndex: 2 },
        ]
      }
    }
  })

  await prisma.readingQuestion.create({
    data: {
      passageId: a1Passage.id,
      type: ExerciseType.TRUE_FALSE,
      question: 'Max is a big black dog.',
      explanation: 'The text says: "Max is a small brown dog."',
      targetSkill: 'Detail',
      cefrLevel: CefrLevel.A1,
      orderIndex: 1,
      options: {
        create: [
          { text: 'True',  isCorrect: false, orderIndex: 0 },
          { text: 'False', isCorrect: true,  orderIndex: 1 },
        ]
      }
    }
  })

  // ── A2 Passage ─────────────────────────────────────────────────────────────
  const a2Passage = await prisma.readingPassage.create({
    data: {
      cefrLevel: CefrLevel.A2,
      title: 'Email: Trip to London',
      slug: 'email-trip-to-london',
      content: `Hi Sarah,\n\nI am writing to tell you about my trip to London! It is a wonderful city. Yesterday, I visited the British Museum. It was very interesting, but it was also very crowded. After that, I walked next to the river Thames and took some beautiful photos.\n\nThe weather is quite cold, so I bought a new coat. Tomorrow, I am going to see a play at the theatre. I will buy you a souvenir before I come back on Friday.\n\nSee you soon,\nTom`,
      wordCount: 82,
      genre: 'Email',
      topic: 'Travel',
      estimatedMinutes: 3,
      learningObjectives: ['Understand simple emails', 'Identify past and future events'],
      status: 'PUBLISHED',
      rightsStatus: 'Original FluentPath content',
    }
  })

  await prisma.readingQuestion.create({
    data: {
      passageId: a2Passage.id,
      type: ExerciseType.MULTIPLE_CHOICE,
      question: 'What did Tom do after visiting the museum?',
      explanation: 'He walked next to the river Thames.',
      targetSkill: 'Detail',
      cefrLevel: CefrLevel.A2,
      orderIndex: 0,
      options: {
        create: [
          { text: 'He bought a new coat.',                  isCorrect: false, orderIndex: 0 },
          { text: 'He walked next to the river Thames.',    isCorrect: true,  orderIndex: 1 },
          { text: 'He saw a play.',                         isCorrect: false, orderIndex: 2 },
        ]
      }
    }
  })

  await prisma.readingQuestion.create({
    data: {
      passageId: a2Passage.id,
      type: ExerciseType.MULTIPLE_CHOICE,
      question: 'When is Tom coming back?',
      explanation: '"I will buy you a souvenir before I come back on Friday."',
      targetSkill: 'Detail',
      cefrLevel: CefrLevel.A2,
      orderIndex: 1,
      options: {
        create: [
          { text: 'Thursday', isCorrect: false, orderIndex: 0 },
          { text: 'Friday',   isCorrect: true,  orderIndex: 1 },
          { text: 'Saturday', isCorrect: false, orderIndex: 2 },
        ]
      }
    }
  })

  // ── B1 Passage ─────────────────────────────────────────────────────────────
  const b1Passage = await prisma.readingPassage.create({
    data: {
      cefrLevel: CefrLevel.B1,
      title: 'The Benefits of Remote Work',
      slug: 'benefits-of-remote-work',
      content: `In recent years, remote work has become increasingly popular. Many companies now allow their employees to work from home, either full-time or a few days a week. This shift has brought several advantages for both employers and workers.\n\nFor employees, the biggest benefit is the lack of a daily commute. This saves time and reduces stress. It also allows for a better work-life balance, as people can spend more time with their families. However, some people find it difficult to separate their professional and personal lives when their office is in their living room.\n\nEmployers have noticed that remote workers are often more productive. Without the distractions of a busy office, employees can focus better on their tasks. Furthermore, companies can save money on office space and electricity. Despite these benefits, managers must ensure that communication remains strong, as it is easy for remote workers to feel isolated from their team.`,
      wordCount: 151,
      genre: 'Article',
      topic: 'Work',
      estimatedMinutes: 5,
      learningObjectives: ['Understand arguments for and against a topic', 'Identify main ideas in paragraphs'],
      status: 'PUBLISHED',
      rightsStatus: 'Original FluentPath content',
    }
  })

  await prisma.readingQuestion.create({
    data: {
      passageId: b1Passage.id,
      type: ExerciseType.MULTIPLE_CHOICE,
      question: 'What is mentioned as the biggest benefit for employees?',
      explanation: '"For employees, the biggest benefit is the lack of a daily commute."',
      targetSkill: 'Detail',
      cefrLevel: CefrLevel.B1,
      orderIndex: 0,
      options: {
        create: [
          { text: 'Higher salary',                              isCorrect: false, orderIndex: 0 },
          { text: 'More time with managers',                    isCorrect: false, orderIndex: 1 },
          { text: 'Not having to travel to work every day',    isCorrect: true,  orderIndex: 2 },
        ]
      }
    }
  })

  await prisma.readingQuestion.create({
    data: {
      passageId: b1Passage.id,
      type: ExerciseType.TRUE_FALSE,
      question: 'Employers spend more money on office space when employees work from home.',
      explanation: 'The text states: "companies can save money on office space"',
      targetSkill: 'Inference',
      cefrLevel: CefrLevel.B1,
      orderIndex: 1,
      options: {
        create: [
          { text: 'True',  isCorrect: false, orderIndex: 0 },
          { text: 'False', isCorrect: true,  orderIndex: 1 },
        ]
      }
    }
  })

  // ── B2 Passage ─────────────────────────────────────────────────────────────
  const b2Passage = await prisma.readingPassage.create({
    data: {
      cefrLevel: CefrLevel.B2,
      title: 'The Impact of Fast Fashion',
      slug: 'impact-of-fast-fashion',
      content: `The phenomenon known as "fast fashion" has revolutionized the clothing industry over the past two decades. By replicating high-fashion designs and mass-producing them at a fraction of the cost, retailers have made trendy clothing accessible to a broader demographic. Consequently, consumers are purchasing more clothes than ever before, often wearing items only a handful of times before discarding them.\n\nWhile this business model is highly profitable, its environmental consequences are severe. The textile industry is currently one of the largest polluters globally, responsible for significant water consumption and chemical runoff. Moreover, the disposal of cheap garments contributes to overflowing landfills. Synthetic fabrics, such as polyester, take hundreds of years to decompose and release microplastics into the ocean during the washing process.\n\nFurthermore, the ethical implications of fast fashion cannot be ignored. To maintain low prices, production is frequently outsourced to developing countries where labor laws are lax. Factory workers often endure hazardous conditions, long hours, and insufficient wages. In response, a growing movement advocating for "slow fashion" emphasizes sustainability, ethical manufacturing, and durability, urging consumers to prioritize quality over quantity.`,
      wordCount: 184,
      genre: 'Article',
      topic: 'Environment & Society',
      estimatedMinutes: 6,
      learningObjectives: ['Comprehend complex arguments', 'Understand vocabulary related to sustainability and ethics'],
      status: 'PUBLISHED',
      rightsStatus: 'Original FluentPath content',
    }
  })

  await prisma.readingQuestion.create({
    data: {
      passageId: b2Passage.id,
      type: ExerciseType.MULTIPLE_CHOICE,
      question: 'According to the text, what is a major environmental consequence of fast fashion?',
      explanation: 'The text mentions it is one of the largest polluters, responsible for water consumption, chemical runoff, and overflowing landfills.',
      targetSkill: 'Detail',
      cefrLevel: CefrLevel.B2,
      orderIndex: 0,
      options: {
        create: [
          { text: 'It creates a shortage of cotton.',                  isCorrect: false, orderIndex: 0 },
          { text: 'It pollutes water and fills landfills.',            isCorrect: true,  orderIndex: 1 },
          { text: 'It causes factories to use too much electricity.',  isCorrect: false, orderIndex: 2 },
          { text: 'It prevents the recycling of older clothes.',       isCorrect: false, orderIndex: 3 },
        ]
      }
    }
  })

  await prisma.readingQuestion.create({
    data: {
      passageId: b2Passage.id,
      type: ExerciseType.MULTIPLE_CHOICE,
      question: 'What is the main goal of the "slow fashion" movement mentioned in the text?',
      explanation: 'The movement "emphasizes sustainability, ethical manufacturing, and durability, urging consumers to prioritize quality over quantity."',
      targetSkill: 'Main Idea',
      cefrLevel: CefrLevel.B2,
      orderIndex: 1,
      options: {
        create: [
          { text: 'To reduce the cost of high-fashion brands.',            isCorrect: false, orderIndex: 0 },
          { text: 'To encourage buying durable, ethically made clothes.',  isCorrect: true,  orderIndex: 1 },
          { text: 'To stop people from buying any clothes at all.',        isCorrect: false, orderIndex: 2 },
          { text: 'To promote the use of synthetic fabrics.',              isCorrect: false, orderIndex: 3 },
        ]
      }
    }
  })

  console.log('Seeding complete! 4 passages, 8 questions created.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
