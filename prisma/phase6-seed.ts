import { PrismaClient } from '@prisma/client'

export async function seedPhase6(prisma: PrismaClient) {
  console.log('Seeding Phase 6 Writing Tasks...')

  // Clear existing writing tasks for idempotency during dev
  await prisma.writingTask.deleteMany()

  // 1. General English Task
  await prisma.writingTask.create({
    data: {
      slug: 'general-english-email-friend',
      title: 'Email to a Friend',
      testType: 'general_english',
      prompt: 'Write an email to a friend telling them about your new job. Explain what you do, what you like about it, and suggest meeting up soon.',
      minimumWords: 100,
      recommendedMinutes: 15,
      status: 'PUBLISHED',
      version: 1,
    }
  })

  // 2. IELTS Academic Task 1 (Line Graph)
  await prisma.writingTask.create({
    data: {
      slug: 'academic-task1-population-graph',
      title: 'Population Growth (Academic Task 1)',
      testType: 'academic',
      taskNumber: 1,
      taskFamily: 'line_graph',
      prompt: 'The graph below shows the population figures for India and China since the year 2000 and predicted population growth up until 2050.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      groundTruthJson: {
        visualType: 'line_graph',
        units: ['billions'],
        timePeriods: ['2000', '2050'],
        keyFeatures: ['China starts higher in 2000', 'India overtakes China around 2030', 'China population peaks and declines'],
        overviewRequirements: ['India population grows steadily', 'China population peaks then falls', 'India overtakes China'],
        acceptableComparisons: ['India grows faster than China', 'China is higher initially']
      },
      minimumWords: 150,
      recommendedMinutes: 20,
      status: 'PUBLISHED',
      version: 1,
    }
  })

  // 3. IELTS General Training Task 1 (Formal Letter)
  await prisma.writingTask.create({
    data: {
      slug: 'general-task1-job-application',
      title: 'Job Application (General Training Task 1)',
      testType: 'general_training',
      taskNumber: 1,
      prompt: 'You have seen an advertisement for a part-time job at a local restaurant.\n\nWrite a letter to the manager. In your letter:\n- explain why you are writing\n- describe any relevant experience you have\n- say when you would be available to work',
      groundTruthJson: {
        situation: 'Applying for a part-time job at a restaurant',
        recipientRelationship: 'Manager (Formal)',
        intendedPurpose: 'Apply for the job',
        expectedTone: 'Formal',
        requiredFunctions: [
          'explain why you are writing',
          'describe any relevant experience you have',
          'say when you would be available to work'
        ]
      },
      minimumWords: 150,
      recommendedMinutes: 20,
      status: 'PUBLISHED',
      version: 1,
    }
  })

  // 4. IELTS Task 2 (Opinion Essay)
  await prisma.writingTask.create({
    data: {
      slug: 'task2-technology-education',
      title: 'Technology in Education (Task 2)',
      testType: 'academic', // Usually task 2 is same for both or testType can just be academic
      taskNumber: 2,
      taskFamily: 'agree_disagree',
      prompt: 'Some people think that technology is replacing the role of teachers in the classroom. To what extent do you agree or disagree?',
      requirementsJson: [
        {
          id: 'state_position',
          instruction: 'state_position',
          required: true,
          promptText: 'To what extent do you agree or disagree?'
        }
      ],
      minimumWords: 250,
      recommendedMinutes: 40,
      status: 'PUBLISHED',
      version: 1,
    }
  })

  console.log('Phase 6 Writing Tasks seeded successfully.')
}
