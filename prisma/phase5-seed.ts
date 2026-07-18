import type { CefrLevel, ExerciseType, PrismaClient } from '@prisma/client'

// ─────────────────────────────────────────────────────────────────────────────
// ORIGINAL FluentPath passages — A1 through B2
// All content is original editorial content created by FluentPath.
// No IELTS, Cambridge, ETS or British Council passages are reproduced.
// ─────────────────────────────────────────────────────────────────────────────

type PassageQuestion = {
  question: string
  type: ExerciseType
  targetSkill: string
  options: { text: string; isCorrect: boolean; distractorRationale?: string }[]
  explanation: string
}

type PassageSeed = {
  slug: string
  cefrLevel: CefrLevel
  title: string
  genre: string
  topic: string
  content: string
  wordCount: number
  estimatedMinutes: number
  targetVocabularyIds: string[]
  targetGrammarConceptIds: string[]
  learningObjectives: string[]
  isIeltsStyle: boolean
  orderIndex: number
  questions: PassageQuestion[]
}

export const READING_PASSAGES: PassageSeed[] = [
  // ── A1: Notice ──────────────────────────────────────────────────────────────
  {
    slug: 'a1-library-hours-notice',
    cefrLevel: 'A1',
    title: 'Library Hours Change',
    genre: 'Notice',
    topic: 'Community Information',
    content: `NOTICE TO ALL MEMBERS

The City Library will have new opening hours starting Monday 7 July.

New hours:
Monday to Friday: 9:00 am – 6:00 pm
Saturday: 10:00 am – 4:00 pm
Sunday: Closed

The library will be closed on Saturday 5 July for staff training.

Please return all books before 5 July.

Thank you for your understanding.

City Library Team`,
    wordCount: 62,
    estimatedMinutes: 1,
    targetVocabularyIds: [],
    targetGrammarConceptIds: [],
    learningObjectives: [
      'Read a public notice and understand key information.',
      'Identify opening times and dates.',
      'Understand simple instructions.',
    ],
    isIeltsStyle: false,
    orderIndex: 1,
    questions: [
      {
        question: 'When does the library open on Saturdays from 7 July?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: '9:00 am', isCorrect: false, distractorRationale: 'That is the weekday opening time, not Saturday.' },
          { text: '10:00 am', isCorrect: true },
          { text: '6:00 pm', isCorrect: false, distractorRationale: 'That is the weekday closing time.' },
          { text: '4:00 pm', isCorrect: false, distractorRationale: 'That is the Saturday closing time, not opening time.' },
        ],
        explanation: 'The notice states Saturday hours are 10:00 am – 4:00 pm.',
      },
      {
        question: 'The library is open on Sundays.',
        type: 'TRUE_FALSE',
        targetSkill: 'Detail',
        options: [
          { text: 'True', isCorrect: false, distractorRationale: 'The notice clearly states Sunday: Closed.' },
          { text: 'False', isCorrect: true },
        ],
        explanation: 'The notice lists Sunday as "Closed".',
      },
      {
        question: 'Why is the library closed on 5 July?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: 'It is a public holiday.', isCorrect: false, distractorRationale: 'The notice does not mention a holiday.' },
          { text: 'The library is moving to a new building.', isCorrect: false, distractorRationale: 'There is no mention of relocation.' },
          { text: 'Staff training is taking place.', isCorrect: true },
          { text: 'All books need to be returned.', isCorrect: false, distractorRationale: 'Returning books is asked of members, not the reason for closure.' },
        ],
        explanation: 'The notice says "closed on Saturday 5 July for staff training".',
      },
    ],
  },

  // ── A1: Short Message ────────────────────────────────────────────────────────
  {
    slug: 'a1-text-message-dentist',
    cefrLevel: 'A1',
    title: 'A Text Message from Mum',
    genre: 'Message',
    topic: 'Everyday Life',
    content: `From: Mum
To: Sam

Hi Sam,

Don't forget! Your dentist appointment is at 3 pm today.
The dentist's name is Dr Hana. The address is 14 Green Street.

Please be there at 2:45 pm. Take bus number 7.

Call me after. 😊

Love,
Mum`,
    wordCount: 50,
    estimatedMinutes: 1,
    targetVocabularyIds: [],
    targetGrammarConceptIds: [],
    learningObjectives: [
      'Understand a short personal message.',
      'Identify names, times and addresses.',
      'Follow simple instructions.',
    ],
    isIeltsStyle: false,
    orderIndex: 2,
    questions: [
      {
        question: 'What time is the dentist appointment?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: '2:45 pm', isCorrect: false, distractorRationale: 'That is the arrival time, not the appointment time.' },
          { text: '3:00 pm', isCorrect: true },
          { text: '3:15 pm', isCorrect: false, distractorRationale: 'This time is not mentioned in the message.' },
          { text: '4:00 pm', isCorrect: false, distractorRationale: 'This time is not mentioned in the message.' },
        ],
        explanation: 'Mum says the appointment is "at 3 pm today".',
      },
      {
        question: 'How should Sam get to the dentist?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: 'Walk', isCorrect: false, distractorRationale: 'Walking is not mentioned.' },
          { text: 'By taxi', isCorrect: false, distractorRationale: 'A taxi is not mentioned.' },
          { text: 'By bus', isCorrect: true },
          { text: 'By car', isCorrect: false, distractorRationale: 'A car is not mentioned.' },
        ],
        explanation: 'Mum says "Take bus number 7".',
      },
    ],
  },

  // ── A2: Email ────────────────────────────────────────────────────────────────
  {
    slug: 'a2-email-project-kickoff',
    cefrLevel: 'A2',
    title: 'Project Kickoff Invitation',
    genre: 'Email',
    topic: 'Professional English',
    content: `From: Leila Mansour <l.mansour@greenbridge.co>
To: All Team Members
Subject: Invitation – Project Kickoff Meeting

Dear Team,

I am writing to invite you to our first project meeting next Tuesday, 15 July, at 10:00 am in Room B4.

The meeting will last about one hour. We will discuss the project goals, divide tasks among team members, and set a start date for each task. Please bring your ideas and any questions you have.

If you cannot attend, please email me before Monday morning.

We are excited to start this project together and I am confident that we will find a good solution for every challenge.

See you on Tuesday!

Leila Mansour
Project Coordinator`,
    wordCount: 110,
    estimatedMinutes: 2,
    targetVocabularyIds: [],
    targetGrammarConceptIds: [],
    learningObjectives: [
      'Read a semi-formal email and understand the main purpose.',
      'Identify key meeting details: date, time, location and agenda.',
      'Understand a request and know how to respond to it.',
    ],
    isIeltsStyle: false,
    orderIndex: 3,
    questions: [
      {
        question: 'What is the main purpose of this email?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Main idea',
        options: [
          { text: 'To report the results of a project.', isCorrect: false, distractorRationale: 'The project has not started yet; results cannot be reported.' },
          { text: 'To invite team members to a meeting.', isCorrect: true },
          { text: 'To ask team members for their opinions by email.', isCorrect: false, distractorRationale: 'Leila asks people to attend the meeting, not reply with opinions by email.' },
          { text: 'To cancel a previous appointment.', isCorrect: false, distractorRationale: 'There is no cancellation; this is a new invitation.' },
        ],
        explanation: 'The subject line and opening sentence both signal that this is an invitation to a first project meeting.',
      },
      {
        question: 'How long will the meeting last?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: '30 minutes', isCorrect: false, distractorRationale: 'The email says "about one hour", not half an hour.' },
          { text: 'About one hour', isCorrect: true },
          { text: 'Two hours', isCorrect: false, distractorRationale: 'Two hours is not mentioned.' },
          { text: 'All day', isCorrect: false, distractorRationale: 'The email gives a specific time, not a full day.' },
        ],
        explanation: '"The meeting will last about one hour."',
      },
      {
        question: 'What should team members do if they cannot attend?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: 'Call Leila on Monday.', isCorrect: false, distractorRationale: 'Leila asks for an email, not a phone call.' },
          { text: 'Send an email before Monday morning.', isCorrect: true },
          { text: 'Come to the meeting late.', isCorrect: false, distractorRationale: 'The email does not suggest coming late is acceptable.' },
          { text: 'Nothing – attendance is not required.', isCorrect: false, distractorRationale: 'Leila expects people to attend or to notify her if they cannot.' },
        ],
        explanation: '"If you cannot attend, please email me before Monday morning."',
      },
      {
        question: 'The email mentions that the project will be easy.',
        type: 'TRUE_FALSE',
        targetSkill: 'Inference',
        options: [
          { text: 'True', isCorrect: false, distractorRationale: 'Leila says there will be "challenges", which implies difficulty.' },
          { text: 'False', isCorrect: true },
        ],
        explanation: 'Leila says she is "confident that we will find a good solution for every challenge", implying challenges are expected.',
      },
    ],
  },

  // ── A2: Tips / Instructions ──────────────────────────────────────────────────
  {
    slug: 'a2-tips-better-sleep',
    cefrLevel: 'A2',
    title: 'Five Tips for Better Sleep',
    genre: 'Instructions / Tips',
    topic: 'Health & Wellbeing',
    content: `Do you have problems sleeping? Here are five easy tips to help you sleep better every night.

1. Go to bed at the same time each night. Your body likes a regular schedule.

2. Turn off your phone and computer one hour before bed. The blue light from screens makes it harder to fall asleep.

3. Keep your bedroom cool and dark. A temperature of around 18°C is ideal for sleep.

4. Avoid coffee and tea after 4 pm. Caffeine can keep you awake for many hours.

5. Do some light exercise during the day, for example a short walk. This helps your body feel ready for sleep at night.

Try these tips for one week and see if you feel better!`,
    wordCount: 118,
    estimatedMinutes: 2,
    targetVocabularyIds: [],
    targetGrammarConceptIds: [],
    learningObjectives: [
      'Understand a list of practical tips.',
      'Identify advice and supporting reasons.',
      'Understand cause and effect in simple sentences.',
    ],
    isIeltsStyle: false,
    orderIndex: 4,
    questions: [
      {
        question: 'According to the text, why should you turn off your phone before bed?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: 'To save battery.', isCorrect: false, distractorRationale: 'The text does not mention saving battery.' },
          { text: 'Because the blue light makes it harder to fall asleep.', isCorrect: true },
          { text: 'Because phone calls might wake you up.', isCorrect: false, distractorRationale: 'Phone calls are not mentioned as the reason.' },
          { text: 'To stop using social media.', isCorrect: false, distractorRationale: 'Social media is not mentioned.' },
        ],
        explanation: '"The blue light from screens makes it harder to fall asleep."',
      },
      {
        question: 'Which of these is NOT mentioned as a tip in the text?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: 'Keep the bedroom dark.', isCorrect: false, distractorRationale: 'Tip 3 mentions keeping the bedroom dark.' },
          { text: 'Drink warm milk before bed.', isCorrect: true },
          { text: 'Avoid caffeine in the evening.', isCorrect: false, distractorRationale: 'Tip 4 mentions avoiding coffee and tea.' },
          { text: 'Exercise during the day.', isCorrect: false, distractorRationale: 'Tip 5 mentions light exercise.' },
        ],
        explanation: 'Warm milk is not mentioned in the text. All other options are directly from the tips.',
      },
      {
        question: 'The text says that caffeine can affect your sleep for many hours.',
        type: 'TRUE_FALSE',
        targetSkill: 'Detail',
        options: [
          { text: 'True', isCorrect: true },
          { text: 'False', isCorrect: false, distractorRationale: 'Tip 4 states "Caffeine can keep you awake for many hours."' },
        ],
        explanation: '"Caffeine can keep you awake for many hours." — directly stated in Tip 4.',
      },
    ],
  },

  // ── B1: App Review ───────────────────────────────────────────────────────────
  {
    slug: 'b1-review-greencity-app',
    cefrLevel: 'B1',
    title: 'Review: GreenCity Mobility App',
    genre: 'Review',
    topic: 'Technology & Transport',
    content: `★★★★☆ — A reliable companion for city commuters

I have been using the GreenCity Mobility app for four months now, and overall I am very satisfied with it. The app makes it easy to plan your journey by public transport in real time.

The main feature I use is the live map, which shows bus and metro positions updated every thirty seconds. This is particularly useful when you are running late and need to work out whether to take the next bus or walk. I have found the arrival estimates to be accurate about eighty per cent of the time, which is better than most apps I have tried.

However, the app has some weaknesses. The search function can be slow when the network is poor, and I have experienced several crashes on older phones. The cycling route feature, which was added in the latest update, still needs improvement — it does not always suggest the safest or most direct path.

Despite these issues, GreenCity remains one of the most reliable transport apps available in the market. The developers respond quickly to feedback and release regular updates to fix problems. If you commute by bus or metro, I would recommend giving it a try. With a few more improvements, it could easily become the best option for city travellers.`,
    wordCount: 215,
    estimatedMinutes: 3,
    targetVocabularyIds: [],
    targetGrammarConceptIds: [],
    learningObjectives: [
      'Read and understand a product review.',
      'Identify the writer\'s opinion and supporting evidence.',
      'Distinguish between positive and negative points.',
      'Understand recommendations and hedged language.',
    ],
    isIeltsStyle: false,
    orderIndex: 5,
    questions: [
      {
        question: 'What is the writer\'s overall opinion of the GreenCity app?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Main idea',
        options: [
          { text: 'Very negative — the app has too many problems.', isCorrect: false, distractorRationale: 'The writer gives four stars and recommends the app despite some weaknesses.' },
          { text: 'Mixed but mostly positive — the app is useful despite some weaknesses.', isCorrect: true },
          { text: 'Completely positive — the app is perfect.', isCorrect: false, distractorRationale: 'The writer clearly identifies weaknesses such as crashes and a poor cycling feature.' },
          { text: 'Neutral — the writer does not recommend the app.', isCorrect: false, distractorRationale: 'The writer explicitly recommends the app in the final paragraph.' },
        ],
        explanation: 'The writer gives four out of five stars, describes the app as "one of the most reliable" but also lists weaknesses, showing a mostly positive but balanced view.',
      },
      {
        question: 'According to the review, what percentage of the time are arrival estimates accurate?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: '100%', isCorrect: false, distractorRationale: 'The writer does not claim the app is always accurate.' },
          { text: 'About 80%', isCorrect: true },
          { text: 'About 50%', isCorrect: false, distractorRationale: 'Fifty per cent is not mentioned.' },
          { text: 'Less than 70%', isCorrect: false, distractorRationale: 'The writer says eighty per cent, which is above seventy.' },
        ],
        explanation: '"I have found the arrival estimates to be accurate about eighty per cent of the time."',
      },
      {
        question: 'The live map updates bus and metro positions every minute.',
        type: 'TRUE_FALSE',
        targetSkill: 'Detail',
        options: [
          { text: 'True', isCorrect: false, distractorRationale: 'The text says "every thirty seconds", not every minute.' },
          { text: 'False', isCorrect: true },
        ],
        explanation: 'The review states positions are "updated every thirty seconds", not every minute.',
      },
      {
        question: 'Which problem with the app does the writer mention?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: 'It is very expensive.', isCorrect: false, distractorRationale: 'Cost is not mentioned in the review.' },
          { text: 'It crashes on older phones.', isCorrect: true },
          { text: 'The live map does not work underground.', isCorrect: false, distractorRationale: 'Underground issues are not mentioned.' },
          { text: 'The developers do not fix bugs.', isCorrect: false, distractorRationale: 'The writer says developers "respond quickly to feedback and release regular updates".' },
        ],
        explanation: '"I have experienced several crashes on older phones."',
      },
      {
        question: 'What does the writer suggest could make the app even better?',
        type: 'SHORT_ANSWER',
        targetSkill: 'Inference',
        options: [
          { text: 'More improvements to the cycling route feature and other updates', isCorrect: true },
        ],
        explanation: 'The writer says "With a few more improvements, it could easily become the best option for city travellers", and specifically mentions the cycling feature needs work.',
      },
    ],
  },

  // ── B1: Article / Guide ───────────────────────────────────────────────────────
  {
    slug: 'b1-article-remote-work',
    cefrLevel: 'B1',
    title: 'Making the Most of Working from Home',
    genre: 'Article',
    topic: 'Professional English / Work',
    content: `Working from home has become common for millions of people. While it offers many benefits — such as saving time on commuting and having a quieter space to concentrate — it also brings challenges that can affect productivity and wellbeing.

One of the most important things you can do is create a dedicated workspace. If possible, choose a room or a corner away from distractions. A tidy desk and good lighting help signal to your brain that it is time to focus.

Managing your time well is equally important. Try to start and finish work at the same time each day to maintain a clear boundary between your professional and personal life. Taking short breaks every ninety minutes can actually improve your concentration, not reduce it.

Communication is another key area. When you are not in the same office as your colleagues, it is easy to feel isolated. Schedule regular check-ins with your team, and do not rely only on email — video calls can make conversations feel more natural and personal.

Finally, look after yourself. Sitting for long periods is bad for your body, so try to stand up and move regularly. Having a clear routine for finishing work — closing your laptop, for example — can help your mind switch off at the end of the day.

Working from home successfully is a skill that can be developed with practice and self-awareness.`,
    wordCount: 220,
    estimatedMinutes: 4,
    targetVocabularyIds: [],
    targetGrammarConceptIds: [],
    learningObjectives: [
      'Read a practical article and identify the main advice given.',
      'Understand the purpose of examples and supporting reasons.',
      'Identify topic sentences and supporting detail.',
      'Understand hedged and qualified recommendations.',
    ],
    isIeltsStyle: false,
    orderIndex: 6,
    questions: [
      {
        question: 'According to the article, what is ONE benefit of working from home?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: 'It is easier to work with colleagues.', isCorrect: false, distractorRationale: 'The article says communication is actually harder when working from home.' },
          { text: 'You save time by not commuting.', isCorrect: true },
          { text: 'You have more meetings.', isCorrect: false, distractorRationale: 'More meetings are not listed as a benefit.' },
          { text: 'It is easier to concentrate because of noise.', isCorrect: false, distractorRationale: 'The article says a quieter space helps concentration — noise is not the benefit.' },
        ],
        explanation: 'The article lists "saving time on commuting" as one of the benefits of working from home.',
      },
      {
        question: 'The article says that taking breaks reduces concentration.',
        type: 'TRUE_FALSE',
        targetSkill: 'Detail',
        options: [
          { text: 'True', isCorrect: false, distractorRationale: 'The article says the opposite — breaks "improve your concentration, not reduce it".' },
          { text: 'False', isCorrect: true },
        ],
        explanation: '"Taking short breaks every ninety minutes can actually improve your concentration, not reduce it."',
      },
      {
        question: 'Why does the writer suggest video calls instead of only email?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Inference',
        options: [
          { text: 'Email is too slow.', isCorrect: false, distractorRationale: 'Speed of email is not mentioned.' },
          { text: 'Video calls are cheaper.', isCorrect: false, distractorRationale: 'Cost is not discussed.' },
          { text: 'Video calls make conversations feel more natural and personal.', isCorrect: true },
          { text: 'Email does not work well when working from home.', isCorrect: false, distractorRationale: 'Email works fine; the point is that video adds something email cannot.' },
        ],
        explanation: '"video calls can make conversations feel more natural and personal".',
      },
      {
        question: 'What does the writer recommend doing at the end of the working day?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: 'Check emails one final time.', isCorrect: false, distractorRationale: 'Checking emails is not suggested as an end-of-day habit.' },
          { text: 'Have a clear routine, such as closing your laptop.', isCorrect: true },
          { text: 'Go for a long run.', isCorrect: false, distractorRationale: 'Exercise is mentioned but not specifically at the end of the day.' },
          { text: 'Call a colleague to discuss tomorrow\'s tasks.', isCorrect: false, distractorRationale: 'This is not recommended in the article.' },
        ],
        explanation: '"Having a clear routine for finishing work — closing your laptop, for example — can help your mind switch off at the end of the day."',
      },
    ],
  },

  // ── B2: Academic-style Report ────────────────────────────────────────────────
  {
    slug: 'b2-report-urban-air-pollution',
    cefrLevel: 'B2',
    title: 'Urban Air Quality and Public Health: Trends and Responses',
    genre: 'Academic Report',
    topic: 'Environment / Health / IELTS Academic',
    content: `Urban air pollution has become one of the most pressing environmental challenges of the twenty-first century. According to data published by environmental monitoring agencies, nitrogen dioxide and particulate matter remain the primary pollutants affecting city populations, with their concentrations frequently exceeding recommended safety thresholds in major metropolitan areas.

The health implications are well documented. Long-term exposure to elevated levels of fine particulate matter — particles smaller than 2.5 micrometres — is strongly associated with respiratory diseases, cardiovascular conditions, and, in certain studies, cognitive decline. Whereas rural populations are generally exposed to lower concentrations of these pollutants, urban dwellers — particularly those residing near high-traffic corridors — face a disproportionately greater risk. The evidence clearly indicates that socio-economic vulnerability compounds this risk, as lower-income communities are more likely to live in proximity to major roads and industrial zones.

In response, several cities have implemented low-emission zones (LEZs) that restrict the entry of older, more polluting vehicles. A comparative review of data from cities that adopted LEZs found a measurable reduction in nitrogen dioxide levels — in some cases achieving a decrease of twelve to fifteen per cent within two years of implementation. Other strategies include expanding urban green infrastructure, incentivising the use of electric vehicles, and investing in high-frequency public transport networks.

However, critics argue that these measures, while necessary, are insufficient on their own. Achieving the scale of reduction needed to protect public health requires systemic changes in urban planning, energy policy, and individual behaviour. Some researchers suggest that without binding international agreements on air quality standards, progress will remain uneven across different national contexts.

The available evidence points towards a dual imperative: adopting immediate local interventions while simultaneously advocating for broader policy frameworks. Cities that have committed to both approaches have shown the most consistent improvement in air quality metrics over the past decade.`,
    wordCount: 285,
    estimatedMinutes: 6,
    targetVocabularyIds: [],
    targetGrammarConceptIds: [],
    learningObjectives: [
      'Read an academic-style report and identify the main argument.',
      'Understand hedged academic language and cautious claims.',
      'Distinguish between evidence, argument and counter-argument.',
      'Identify the writer\'s conclusion and supporting reasoning.',
    ],
    isIeltsStyle: true,
    orderIndex: 7,
    questions: [
      {
        question: 'What are the two main pollutants mentioned in the report?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: 'Carbon dioxide and sulphur dioxide', isCorrect: false, distractorRationale: 'Carbon dioxide and sulphur dioxide are not named as the primary pollutants in this report.' },
          { text: 'Nitrogen dioxide and particulate matter', isCorrect: true },
          { text: 'Ozone and nitrogen oxide', isCorrect: false, distractorRationale: 'Ozone is not mentioned as a primary pollutant in this text.' },
          { text: 'Lead and carbon monoxide', isCorrect: false, distractorRationale: 'Neither lead nor carbon monoxide is identified as a primary pollutant here.' },
        ],
        explanation: 'The report explicitly states "nitrogen dioxide and particulate matter remain the primary pollutants affecting city populations".',
      },
      {
        question: 'According to the report, which group faces the greatest health risk from air pollution?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: 'Rural populations', isCorrect: false, distractorRationale: 'Rural populations are said to face lower concentrations, not higher risk.' },
          { text: 'City workers who commute by car', isCorrect: false, distractorRationale: 'Car commuters are not specifically identified as the highest-risk group.' },
          { text: 'Lower-income urban communities near major roads', isCorrect: true },
          { text: 'Children under five years old', isCorrect: false, distractorRationale: 'Children are not specifically mentioned in this passage.' },
        ],
        explanation: 'The report states that "socio-economic vulnerability compounds this risk, as lower-income communities are more likely to live in proximity to major roads and industrial zones".',
      },
      {
        question: 'Low-emission zones reduced nitrogen dioxide levels by up to twelve to fifteen per cent within two years.',
        type: 'TRUE_FALSE',
        targetSkill: 'Detail',
        options: [
          { text: 'True', isCorrect: true },
          { text: 'False', isCorrect: false, distractorRationale: 'The report states this figure directly: "a decrease of twelve to fifteen per cent within two years of implementation".' },
        ],
        explanation: '"achieving a decrease of twelve to fifteen per cent within two years of implementation".',
      },
      {
        question: 'What criticism do some researchers make about local air quality interventions?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Inference',
        options: [
          { text: 'They are too expensive to implement.', isCorrect: false, distractorRationale: 'Cost is not the criticism raised by researchers in this paragraph.' },
          { text: 'They are unnecessary because air quality is already improving.', isCorrect: false, distractorRationale: 'The report does not suggest air quality is no longer a problem.' },
          { text: 'They are not sufficient without broader systemic and international changes.', isCorrect: true },
          { text: 'They only benefit wealthy urban areas.', isCorrect: false, distractorRationale: 'This is an implication of the socio-economic point, not the specific criticism in paragraph 4.' },
        ],
        explanation: 'Critics argue that local measures are "insufficient on their own" and that "systemic changes" and "binding international agreements" are also needed.',
      },
      {
        question: 'What conclusion does the report reach about how cities should respond to air pollution?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Main idea',
        options: [
          { text: 'Cities should wait for international agreements before acting.', isCorrect: false, distractorRationale: 'Waiting is explicitly rejected — both immediate and broader action are recommended together.' },
          { text: 'Local interventions alone are enough if implemented quickly.', isCorrect: false, distractorRationale: 'The report says local measures alone are insufficient.' },
          { text: 'Both immediate local interventions and broader policy frameworks are needed.', isCorrect: true },
          { text: 'Only systemic international change will make a real difference.', isCorrect: false, distractorRationale: 'The report advocates a "dual imperative", not only systemic change.' },
        ],
        explanation: '"Cities that have committed to both approaches have shown the most consistent improvement" — the report advocates a "dual imperative" of local action AND broader policy.',
      },
      {
        question: 'The word "whereas" in paragraph 2 is used to introduce a contrast.',
        type: 'TRUE_FALSE',
        targetSkill: 'Reference',
        options: [
          { text: 'True', isCorrect: true },
          { text: 'False', isCorrect: false, distractorRationale: '"Whereas" is a conjunction that contrasts rural lower exposure with urban higher risk.' },
        ],
        explanation: '"Whereas rural populations are generally exposed to lower concentrations… urban dwellers… face a disproportionately greater risk." — "whereas" signals a contrast.',
      },
    ],
  },

  // ── B2: Short Story ──────────────────────────────────────────────────────────
  {
    slug: 'b2-story-the-last-train',
    cefrLevel: 'B2',
    title: 'The Last Train',
    genre: 'Short Story',
    topic: 'General English / Narrative',
    content: `The platform was empty. Mira glanced at the large clock above the departures board: 23:47. Thirteen minutes. She pulled her coat tighter around her shoulders and stared down the dark tunnel, as though willpower alone could summon the train.

She had almost missed it before — once, two years ago, when she had stopped to help an elderly man who had dropped all his groceries outside the station entrance. She had sprinted down two flights of stairs, her heart hammering, and slid onto the train just as the doors closed. The man had pressed a crumpled five-pound note into her hand as a thank-you. She had kept it, folded small, in the back of her purse ever since. Not for the money. For the reminder that stopping — even when you are running late — is sometimes the right decision.

Tonight, however, there was no one else on the platform. Just Mira, the distant sound of a busker echoing somewhere in the tunnels above, and the particular silence that only empty train stations seem to produce.

23:54. The board flickered. Then the familiar rattle of the approaching train filled the tunnel, and the warm rush of displaced air reached her first, just before the headlights appeared.

She stepped forward as the doors opened, grateful — as she always was on the last train home — for the simple fact of arriving.`,
    wordCount: 240,
    estimatedMinutes: 5,
    targetVocabularyIds: [],
    targetGrammarConceptIds: [],
    learningObjectives: [
      'Follow a short narrative and understand character and setting.',
      'Infer character\'s feelings and motivations from context.',
      'Understand narrative tense use (past simple, past continuous, past perfect).',
      'Appreciate tone and atmosphere in descriptive prose.',
    ],
    isIeltsStyle: false,
    orderIndex: 8,
    questions: [
      {
        question: 'Why has Mira kept the five-pound note in her purse?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Inference',
        options: [
          { text: 'Because it is worth a lot of money.', isCorrect: false, distractorRationale: 'She explicitly says "Not for the money."' },
          { text: 'As a reminder that stopping to help someone is sometimes the right choice.', isCorrect: true },
          { text: 'Because the old man told her to keep it.', isCorrect: false, distractorRationale: 'The man gave it as a thank-you; there is no instruction to keep it.' },
          { text: 'Because she feels guilty about leaving him.', isCorrect: false, distractorRationale: 'She did help him and reached the train in time; guilt is not implied.' },
        ],
        explanation: '"Not for the money. For the reminder that stopping — even when you are running late — is sometimes the right decision."',
      },
      {
        question: 'What happened when Mira helped the elderly man two years ago?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Detail',
        options: [
          { text: 'She missed her train.', isCorrect: false, distractorRationale: 'She "almost missed it" but managed to board just before the doors closed.' },
          { text: 'She almost missed the train but managed to get on.', isCorrect: true },
          { text: 'The man gave her a ten-pound note.', isCorrect: false, distractorRationale: 'The note was five pounds, not ten.' },
          { text: 'She ran but the train left without her.', isCorrect: false, distractorRationale: 'She "slid onto the train just as the doors closed", so she made it.' },
        ],
        explanation: '"She had almost missed it before… She had sprinted down two flights of stairs… and slid onto the train just as the doors closed."',
      },
      {
        question: 'The atmosphere on the platform tonight is described as lively and busy.',
        type: 'TRUE_FALSE',
        targetSkill: 'Inference',
        options: [
          { text: 'True', isCorrect: false, distractorRationale: 'The platform is described as "empty" with "the particular silence that only empty train stations seem to produce".' },
          { text: 'False', isCorrect: true },
        ],
        explanation: '"The platform was empty." / "the particular silence that only empty train stations seem to produce." — the atmosphere is quiet and isolated.',
      },
      {
        question: 'What does the phrase "willpower alone could summon the train" suggest about Mira?',
        type: 'MULTIPLE_CHOICE',
        targetSkill: 'Inference',
        options: [
          { text: 'She believes she has special powers.', isCorrect: false, distractorRationale: 'This is figurative language, not a literal claim.' },
          { text: 'She is anxious and hoping the train will come on time.', isCorrect: true },
          { text: 'She is bored and not paying attention.', isCorrect: false, distractorRationale: 'She is staring intently down the tunnel, showing active engagement, not boredom.' },
          { text: 'She has used this train many times before.', isCorrect: false, distractorRationale: 'Familiarity may be implied but is not what this phrase conveys.' },
        ],
        explanation: 'The image of using "willpower alone" to summon the train is a vivid description of Mira\'s anxious anticipation — she wishes and hopes for it to arrive.',
      },
    ],
  },
]

export async function seedPhase5(prisma: PrismaClient) {
  console.log('\n📖 Seeding Phase 5: Reading Lab passages...')

  for (const passageDef of READING_PASSAGES) {
    const { questions, ...passageData } = passageDef

    // Upsert passage
    const passage = await prisma.readingPassage.upsert({
      where: { slug: passageData.slug },
      create: {
        ...passageData,
        source: 'Original FluentPath editorial content',
        rightsStatus: 'Original FluentPath content',
        sourceRecords: [
          {
            label: 'FluentPath original reading passage',
            publisher: 'FluentPath',
            purpose: 'Original learner practice content',
            rightsStatus: 'ORIGINAL',
          },
        ],
        status: 'PUBLISHED',
        version: 1,
      },
      update: {
        title: passageData.title,
        content: passageData.content,
        wordCount: passageData.wordCount,
        genre: passageData.genre,
        topic: passageData.topic,
        estimatedMinutes: passageData.estimatedMinutes,
        learningObjectives: passageData.learningObjectives,
        sourceRecords: [
          {
            label: 'FluentPath original reading passage',
            publisher: 'FluentPath',
            purpose: 'Original learner practice content',
            rightsStatus: 'ORIGINAL',
          },
        ],
        status: 'PUBLISHED',
      },
    })

    await prisma.readingPassageVersion.upsert({
      where: {
        passageId_version: {
          passageId: passage.id,
          version: 1,
        },
      },
      create: {
        passageId: passage.id,
        version: 1,
        snapshot: {
          ...passageData,
          questions,
          source: 'Original FluentPath editorial content',
          rightsStatus: 'Original FluentPath content',
        },
      },
      update: {},
    })

    // Remove and recreate questions on each seed run for idempotency
    await prisma.readingQuestion.deleteMany({ where: { passageId: passage.id } })

    for (let qi = 0; qi < questions.length; qi++) {
      const q = questions[qi]
      const question = await prisma.readingQuestion.create({
        data: {
          passageId: passage.id,
          type: q.type,
          question: q.question,
          explanation: q.explanation,
          targetSkill: q.targetSkill,
          cefrLevel: passageData.cefrLevel,
          orderIndex: qi,
          version: 1,
        },
      })

      for (let oi = 0; oi < q.options.length; oi++) {
        const opt = q.options[oi]
        await prisma.readingAnswerOption.create({
          data: {
            questionId: question.id,
            text: opt.text,
            isCorrect: opt.isCorrect,
            distractorRationale: opt.distractorRationale ?? null,
            orderIndex: oi,
          },
        })
      }
    }

    console.log(`  ✅ ${passageData.cefrLevel} — ${passageData.title} (${questions.length} questions)`)
  }

  console.log('📖 Phase 5 Reading Lab seed complete.')
}
