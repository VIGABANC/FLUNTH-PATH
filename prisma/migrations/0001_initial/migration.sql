-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "CefrLevel" AS ENUM ('A1', 'A2', 'B1', 'B2');

-- CreateEnum
CREATE TYPE "Skill" AS ENUM ('GRAMMAR', 'VOCABULARY', 'READING', 'LISTENING', 'WRITING', 'SPEAKING');

-- CreateEnum
CREATE TYPE "ExerciseType" AS ENUM ('MULTIPLE_CHOICE', 'FILL_BLANK', 'WORD_ORDER', 'MATCHING', 'ERROR_CORRECTION', 'SENTENCE_REWRITE', 'DIALOGUE_COMPLETION', 'FREE_PRODUCTION', 'TRUE_FALSE', 'SHORT_ANSWER', 'TRANSLATION');

-- CreateEnum
CREATE TYPE "SectionType" AS ENUM ('DIAGNOSTIC', 'CONTEXT', 'MEANING_USE', 'FORM_TABLE', 'PRONUNCIATION_NOTES', 'TIMELINE', 'EXAMPLES', 'COMMON_ERRORS', 'CONTRAST', 'GUIDED_PRACTICE', 'CONTROLLED_PRACTICE', 'ERROR_CORRECTION', 'SENTENCE_TRANSFORMATION', 'DIALOGUE', 'FREE_PRODUCTION', 'CHECKPOINT');

-- CreateEnum
CREATE TYPE "MasteryState" AS ENUM ('NOT_STARTED', 'LEARNING', 'PRACTISED', 'MASTERED', 'NEEDS_REVIEW');

-- CreateEnum
CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('CONTENT_EDITOR', 'REVIEWER', 'ADMINISTRATOR');

-- CreateEnum
CREATE TYPE "EditorialStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "AdminContentDomain" AS ENUM ('COURSES', 'LEVELS', 'MODULES', 'GRAMMAR_LESSONS', 'EXERCISES', 'QUESTION_BANK', 'VOCABULARY', 'VERBS', 'READING_PASSAGES', 'LISTENING_CONTENT', 'WRITING_TASKS', 'SPEAKING_TASKS', 'IELTS_TESTS', 'MEDIA_ASSETS', 'TRANSLATIONS', 'SOURCE_RIGHTS');

-- CreateEnum
CREATE TYPE "AiOpsFeature" AS ENUM ('TUTOR', 'TRANSLATION', 'WORD_ANALYSIS', 'GRAMMAR_FEEDBACK', 'WRITING_ASSESSMENT', 'SPEECH_TO_TEXT', 'SPEAKING_ASSESSMENT', 'TEXT_TO_SPEECH', 'FALLBACK');

-- CreateEnum
CREATE TYPE "AiOpsStatus" AS ENUM ('DRAFT', 'STAGED', 'ACTIVE', 'ROLLED_BACK', 'RETIRED');

-- CreateEnum
CREATE TYPE "AdminWorkflowKind" AS ENUM ('DATA_EXPORT', 'DELETION');

-- CreateEnum
CREATE TYPE "AdminWorkflowStatus" AS ENUM ('REQUESTED', 'APPROVED', 'COMPLETED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RightsStatus" AS ENUM ('REFERENCE_ONLY', 'LICENSED', 'PUBLIC_DOMAIN', 'PERMISSION_REQUIRED');

-- CreateEnum
CREATE TYPE "ListeningQuestionType" AS ENUM ('MULTIPLE_CHOICE', 'DICTATION', 'MISSING_WORDS', 'SPEAKER_MATCHING', 'TRUE_FALSE_NOT_GIVEN', 'NOTE_COMPLETION', 'FORM_COMPLETION', 'SENTENCE_COMPLETION', 'IELTS_SECTION');

-- CreateEnum
CREATE TYPE "SpeakingMode" AS ENUM ('READ_ALOUD', 'REPEAT_AFTER_SPEAKER', 'SHADOWING', 'DESCRIBE_IMAGE', 'DAILY_QUESTION', 'ROLE_PLAY', 'ONE_MINUTE_CHALLENGE', 'IELTS_PART_1', 'IELTS_PART_2', 'IELTS_PART_3', 'FULL_SIMULATION');

-- CreateEnum
CREATE TYPE "AudioAccessLevel" AS ENUM ('PUBLIC_LICENSED', 'PRIVATE_LEARNING', 'PRIVATE_USER_RECORDING');

-- CreateEnum
CREATE TYPE "SpeakingSubmissionStatus" AS ENUM ('DRAFT', 'UPLOAD_ISSUED', 'UPLOADED', 'TRANSCRIBING', 'ASSESSING', 'COMPLETED', 'FAILED', 'DELETED');

-- CreateEnum
CREATE TYPE "AudioQualityStatus" AS ENUM ('POOR', 'USABLE', 'GOOD');

-- CreateEnum
CREATE TYPE "DifficultyRating" AS ENUM ('AGAIN', 'HARD', 'GOOD', 'EASY');

-- CreateEnum
CREATE TYPE "VocabularyRegister" AS ENUM ('INFORMAL', 'NEUTRAL', 'FORMAL', 'ACADEMIC');

-- CreateEnum
CREATE TYPE "VerbRegularity" AS ENUM ('REGULAR', 'IRREGULAR');

-- CreateEnum
CREATE TYPE "VerbTransitivity" AS ENUM ('TRANSITIVE', 'INTRANSITIVE', 'BOTH', 'LINKING');

-- CreateEnum
CREATE TYPE "FlashcardType" AS ENUM ('VOCABULARY', 'GRAMMAR', 'VERB', 'CLOZE', 'COLLOCATION', 'PHRASE', 'PERSONAL_MISTAKE');

-- CreateEnum
CREATE TYPE "FlashcardSourceType" AS ENUM ('VOCABULARY_ENTRY', 'VOCABULARY_SENSE', 'VERB', 'GRAMMAR_LESSON', 'READING_SELECTION', 'WRITING_ERROR', 'SPEAKING_ERROR', 'REPEATED_TEST_MISTAKE', 'PHRASE', 'COLLOCATION', 'PERSONAL_MISTAKE', 'CUSTOM');

-- CreateEnum
CREATE TYPE "WritingTaskType" AS ENUM ('GENERAL_EMAIL', 'GENERAL_DESCRIPTION', 'GENERAL_STORY', 'IELTS_TASK1', 'IELTS_TASK2');

-- CreateEnum
CREATE TYPE "IeltsSection" AS ENUM ('LISTENING', 'READING', 'WRITING', 'SPEAKING');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('STUDENT', 'EDITOR', 'CONTENT_EDITOR', 'REVIEWER', 'ADMIN', 'ADMINISTRATOR');

-- CreateEnum
CREATE TYPE "LanguagePref" AS ENUM ('ARABIC', 'FRENCH', 'BOTH', 'NONE');

-- CreateEnum
CREATE TYPE "ExplanationPref" AS ENUM ('ENGLISH_FIRST', 'BILINGUAL', 'TRANSLATION_FIRST');

-- CreateEnum
CREATE TYPE "PronunciationPref" AS ENUM ('BRITISH', 'AMERICAN', 'MIXED');

-- CreateEnum
CREATE TYPE "IeltsType" AS ENUM ('ACADEMIC', 'GENERAL_TRAINING', 'NONE');

-- CreateEnum
CREATE TYPE "IeltsContentMode" AS ENUM ('PRACTICE', 'SECTION_TEST', 'FULL_MOCK');

-- CreateEnum
CREATE TYPE "IeltsQuestionKind" AS ENUM ('MULTIPLE_CHOICE', 'MATCHING', 'PLAN_MAP_DIAGRAM_LABELLING', 'FORM_COMPLETION', 'NOTE_COMPLETION', 'TABLE_COMPLETION', 'FLOWCHART_COMPLETION', 'SUMMARY_COMPLETION', 'SENTENCE_COMPLETION', 'SHORT_ANSWER', 'TRUE_FALSE_NOT_GIVEN', 'YES_NO_NOT_GIVEN', 'MATCHING_HEADINGS', 'MATCHING_FEATURES', 'MATCHING_SENTENCE_ENDINGS');

-- CreateEnum
CREATE TYPE "IeltsAttemptStatus" AS ENUM ('IN_PROGRESS', 'SUBMITTED', 'EXPIRED_SUBMITTED', 'ABANDONED');

-- CreateEnum
CREATE TYPE "AnalyticsEventType" AS ENUM ('STUDY_SESSION', 'LESSON_COMPLETION', 'GRAMMAR_ATTEMPT', 'MASTERY_UPDATE', 'VOCABULARY_REVIEW', 'READING_ATTEMPT', 'LISTENING_ATTEMPT', 'WRITING_ASSESSMENT', 'SPEAKING_ASSESSMENT', 'IELTS_TEST', 'ACHIEVEMENT');

-- CreateEnum
CREATE TYPE "AnalyticsModule" AS ENUM ('STUDY', 'GRAMMAR', 'VOCABULARY', 'READING', 'LISTENING', 'WRITING', 'SPEAKING', 'IELTS', 'ACHIEVEMENT');

-- CreateEnum
CREATE TYPE "WeakSpotSeverity" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "AnalyticsTrend" AS ENUM ('IMPROVING', 'STABLE', 'DECLINING');

-- CreateEnum
CREATE TYPE "TutorMode" AS ENUM ('EXPLAIN_GRAMMAR', 'COMPARE_STRUCTURES', 'GIVE_EXAMPLES', 'GENERATE_PRACTICE', 'QUIZ', 'CORRECT_SENTENCE', 'REVIEW_MISTAKES', 'EXPLAIN_DASHBOARD_INSIGHT', 'PLAN_STUDY_SESSION');

-- CreateEnum
CREATE TYPE "LearningGoal" AS ENUM ('IMPROVE_GENERAL', 'REACH_A2', 'REACH_B1', 'REACH_B2', 'PREPARE_IELTS_5_5', 'PREPARE_IELTS_6_PLUS', 'IMPROVE_GRAMMAR', 'IMPROVE_VOCABULARY', 'IMPROVE_READING', 'IMPROVE_WRITING', 'IMPROVE_LISTENING', 'IMPROVE_SPEAKING', 'PROFESSIONAL_ENGLISH');

-- CreateTable
CREATE TABLE "user_profiles" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "displayName" TEXT,
    "avatarUrl" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'STUDENT',
    "learningGoal" "LearningGoal" NOT NULL DEFAULT 'IMPROVE_GENERAL',
    "languagePref" "LanguagePref" NOT NULL DEFAULT 'NONE',
    "explanationPref" "ExplanationPref" NOT NULL DEFAULT 'ENGLISH_FIRST',
    "pronunciationPref" "PronunciationPref" NOT NULL DEFAULT 'MIXED',
    "ieltsType" "IeltsType" NOT NULL DEFAULT 'NONE',
    "targetIeltsDate" TIMESTAMP(3),
    "nativeLanguage" TEXT,
    "interfaceTheme" TEXT NOT NULL DEFAULT 'system',
    "selfAssessment" JSONB,
    "studyGoalMinutes" INTEGER NOT NULL DEFAULT 20,
    "studyDays" TEXT[],
    "reminderTime" TEXT,
    "timezone" TEXT NOT NULL DEFAULT 'UTC',
    "cefrLevel" "CefrLevel" NOT NULL DEFAULT 'A1',
    "targetCefrLevel" "CefrLevel" NOT NULL DEFAULT 'B2',
    "ieltsBandTarget" DOUBLE PRECISION DEFAULT 5.5,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "streakDays" INTEGER NOT NULL DEFAULT 0,
    "lastStudyDate" TIMESTAMP(3),
    "onboardingDone" BOOLEAN NOT NULL DEFAULT false,
    "placementDone" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cefr_skill_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "grammarLevel" "CefrLevel",
    "vocabularyLevel" "CefrLevel",
    "readingLevel" "CefrLevel",
    "listeningLevel" "CefrLevel",
    "writingLevel" "CefrLevel",
    "speakingLevel" "CefrLevel",
    "confidence" TEXT NOT NULL DEFAULT 'low',
    "evidenceCount" INTEGER NOT NULL DEFAULT 0,
    "strengths" TEXT[],
    "gaps" TEXT[],
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cefr_skill_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "placement_questions" (
    "id" TEXT NOT NULL,
    "versionId" TEXT,
    "skill" "Skill" NOT NULL,
    "cefrLevel" "CefrLevel" NOT NULL,
    "itemType" TEXT NOT NULL DEFAULT 'multiple_choice',
    "difficulty" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "discrimination" DOUBLE PRECISION,
    "conceptTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "reviewStatus" TEXT NOT NULL DEFAULT 'reviewed',
    "question" TEXT NOT NULL,
    "options" JSONB NOT NULL,
    "correctAnswer" TEXT NOT NULL,
    "acceptableAnswers" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sourceMetadata" JSONB,
    "explanation" TEXT,
    "orderIndex" INTEGER NOT NULL,

    CONSTRAINT "placement_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "placement_test_results" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "grammarScore" DOUBLE PRECISION NOT NULL,
    "vocabScore" DOUBLE PRECISION NOT NULL,
    "readingScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "overallCefr" "CefrLevel" NOT NULL,
    "confidence" TEXT NOT NULL DEFAULT 'low',
    "evidenceCount" INTEGER NOT NULL DEFAULT 0,
    "skillEstimates" JSONB NOT NULL DEFAULT '[]',
    "weakConcepts" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "recommendedStart" "CefrLevel",
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "placement_test_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "placement_attempts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "versionId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "currentSkill" "Skill" NOT NULL DEFAULT 'GRAMMAR',
    "currentIndex" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "submittedAt" TIMESTAMP(3),
    "resultJson" JSONB,

    CONSTRAINT "placement_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "placement_responses" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "userAnswer" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "placement_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "placement_tests" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'PUBLISHED',
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "placement_tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "placement_test_versions" (
    "id" TEXT NOT NULL,
    "testId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'PUBLISHED',
    "assessmentVersion" TEXT NOT NULL DEFAULT 'phase2-placement-v1',
    "contentSnapshot" JSONB NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "placement_test_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_plans" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "tasks" JSONB NOT NULL,
    "xpEarned" INTEGER NOT NULL DEFAULT 0,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grammar_courses" (
    "id" TEXT NOT NULL,
    "cefrLevel" "CefrLevel" NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "grammar_courses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grammar_modules" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "grammar_modules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grammar_lessons" (
    "id" TEXT NOT NULL,
    "moduleId" TEXT NOT NULL,
    "cefrLevel" "CefrLevel" NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "learningObjective" TEXT NOT NULL,
    "grammarProfileNotes" TEXT,
    "estimatedMinutes" INTEGER NOT NULL DEFAULT 15,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "contentVersion" INTEGER NOT NULL DEFAULT 1,
    "contentStatus" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "reviewerId" TEXT,

    CONSTRAINT "grammar_lessons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grammar_lesson_versions" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "snapshot" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "grammar_lesson_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lesson_sections" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "type" "SectionType" NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "title" TEXT,
    "content" JSONB NOT NULL,
    "arabicTrans" JSONB,
    "frenchTrans" JSONB,

    CONSTRAINT "lesson_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grammar_concepts" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "cefrLevel" "CefrLevel" NOT NULL,

    CONSTRAINT "grammar_concepts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grammar_lesson_concepts" (
    "lessonId" TEXT NOT NULL,
    "conceptId" TEXT NOT NULL,

    CONSTRAINT "grammar_lesson_concepts_pkey" PRIMARY KEY ("lessonId","conceptId")
);

-- CreateTable
CREATE TABLE "grammar_prerequisites" (
    "lessonId" TEXT NOT NULL,
    "prerequisiteId" TEXT NOT NULL,

    CONSTRAINT "grammar_prerequisites_pkey" PRIMARY KEY ("lessonId","prerequisiteId")
);

-- CreateTable
CREATE TABLE "exercise_templates" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "sectionId" TEXT,
    "type" "ExerciseType" NOT NULL,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "block" TEXT NOT NULL DEFAULT 'GUIDED_PRACTICE',
    "isGraded" BOOLEAN NOT NULL DEFAULT true,
    "hint" TEXT,
    "arabicHint" TEXT,
    "frenchHint" TEXT,

    CONSTRAINT "exercise_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "questions" (
    "id" TEXT NOT NULL,
    "exerciseId" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "mediaUrl" TEXT,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "cefrLevel" "CefrLevel" NOT NULL,
    "explanation" TEXT,
    "arabicExpl" TEXT,
    "frenchExpl" TEXT,

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "answer_options" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "answer_options_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "acceptable_answers" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "answerText" TEXT NOT NULL,
    "caseSensitive" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "acceptable_answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grammar_attempts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "contentVersion" INTEGER NOT NULL DEFAULT 1,
    "phase" TEXT NOT NULL,
    "score" DOUBLE PRECISION,
    "maxScore" DOUBLE PRECISION,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "grammar_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grammar_answer_feedback" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "userAnswer" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "isPartialCredit" BOOLEAN NOT NULL DEFAULT false,
    "errorCategory" TEXT,
    "aiExplanation" TEXT,
    "correctedAnswer" TEXT,
    "ruleMatched" TEXT,
    "confidenceScore" DOUBLE PRECISION,
    "addedToMistakeBank" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "grammar_answer_feedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mastery_records" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "state" "MasteryState" NOT NULL DEFAULT 'NOT_STARTED',
    "checkpointScore" DOUBLE PRECISION,
    "productionDone" BOOLEAN NOT NULL DEFAULT false,
    "delayedReviewDone" BOOLEAN NOT NULL DEFAULT false,
    "criticalErrorCount" INTEGER NOT NULL DEFAULT 0,
    "lastAttemptAt" TIMESTAMP(3),
    "nextReviewAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mastery_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_sources" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "publisher" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'REFERENCE_ONLY',
    "accessedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_sources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_reviews" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "status" "ContentStatus" NOT NULL,
    "notes" TEXT,
    "reviewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_prompt_versions" (
    "id" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_prompt_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lesson_completions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonSlug" TEXT NOT NULL,
    "contentVersion" INTEGER NOT NULL DEFAULT 1,
    "score" DOUBLE PRECISION NOT NULL DEFAULT 100,
    "mastered" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lesson_completions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exercise_attempts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonSlug" TEXT NOT NULL,
    "userAnswer" TEXT NOT NULL,
    "correct" BOOLEAN NOT NULL,
    "attemptedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exercise_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vocabulary_words" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "headword" TEXT NOT NULL,
    "lemma" TEXT NOT NULL,
    "partOfSpeech" TEXT NOT NULL,
    "cefrLevel" "CefrLevel" NOT NULL,
    "frequencyBand" TEXT,
    "frequencyRank" INTEGER,
    "simpleDefinition" TEXT NOT NULL,
    "arabicTranslation" TEXT NOT NULL,
    "frenchTranslation" TEXT NOT NULL,
    "britishIpa" TEXT,
    "americanIpa" TEXT,
    "pronunciationNotes" JSONB,
    "originalExamples" TEXT[],
    "collocations" JSONB,
    "synonyms" TEXT[],
    "antonyms" TEXT[],
    "wordFamily" JSONB,
    "register" "VocabularyRegister" NOT NULL DEFAULT 'NEUTRAL',
    "commonMistakes" JSONB,
    "topicTags" TEXT[],
    "academicRelevance" INTEGER NOT NULL DEFAULT 0,
    "ieltsRelevance" INTEGER NOT NULL DEFAULT 0,
    "sourceName" TEXT NOT NULL DEFAULT 'Original FluentPath editorial content',
    "sourceUrl" TEXT,
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'REFERENCE_ONLY',
    "rightsNotes" TEXT,
    "contentStatus" "ContentStatus" NOT NULL DEFAULT 'REVIEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vocabulary_words_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vocabulary_senses" (
    "id" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,
    "senseNumber" INTEGER NOT NULL,
    "cefrLevel" "CefrLevel" NOT NULL,
    "definition" TEXT NOT NULL,
    "arabicTranslation" TEXT NOT NULL,
    "frenchTranslation" TEXT NOT NULL,
    "originalExample" TEXT NOT NULL,
    "contextLabel" TEXT,
    "collocations" JSONB,
    "synonyms" TEXT[],
    "antonyms" TEXT[],
    "grammarNotes" TEXT,
    "commonMistakes" JSONB,
    "academicRelevance" BOOLEAN NOT NULL DEFAULT false,
    "ieltsRelevance" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vocabulary_senses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "saved_words" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "wordId" TEXT NOT NULL,
    "senseId" TEXT,
    "notes" TEXT,
    "masteryState" "MasteryState" NOT NULL DEFAULT 'LEARNING',
    "savedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "saved_words_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verbs" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "base" TEXT NOT NULL,
    "cefrLevel" "CefrLevel" NOT NULL,
    "thirdPerson" TEXT NOT NULL,
    "pastSimple" TEXT NOT NULL,
    "pastParticiple" TEXT NOT NULL,
    "presentParticiple" TEXT NOT NULL,
    "regularity" "VerbRegularity" NOT NULL,
    "britishVariant" TEXT,
    "americanVariant" TEXT,
    "britishIpa" TEXT,
    "americanIpa" TEXT,
    "meanings" JSONB NOT NULL,
    "arabicTranslation" TEXT NOT NULL,
    "frenchTranslation" TEXT NOT NULL,
    "transitivity" "VerbTransitivity" NOT NULL DEFAULT 'BOTH',
    "patterns" JSONB NOT NULL,
    "tenseExamples" JSONB NOT NULL,
    "collocations" JSONB,
    "commonErrors" JSONB,
    "confusingVerbs" JSONB,
    "miniTest" JSONB,
    "sourceName" TEXT NOT NULL DEFAULT 'Original FluentPath editorial content',
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'REFERENCE_ONLY',
    "contentStatus" "ContentStatus" NOT NULL DEFAULT 'REVIEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verbs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "phrasal_verbs" (
    "id" TEXT NOT NULL,
    "verbId" TEXT NOT NULL,
    "phrasal" TEXT NOT NULL,
    "cefrLevel" "CefrLevel" NOT NULL,
    "meaning" TEXT NOT NULL,
    "example" TEXT NOT NULL,
    "arabicTranslation" TEXT,
    "frenchTranslation" TEXT,
    "separable" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "phrasal_verbs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_passages" (
    "id" TEXT NOT NULL,
    "cefrLevel" "CefrLevel" NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "wordCount" INTEGER NOT NULL,
    "genre" TEXT NOT NULL DEFAULT 'General',
    "topic" TEXT,
    "estimatedMinutes" INTEGER NOT NULL DEFAULT 3,
    "targetVocabularyIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "targetGrammarConceptIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "learningObjectives" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "audioAssetId" TEXT,
    "audioLicenseType" "RightsStatus" NOT NULL DEFAULT 'REFERENCE_ONLY',
    "audioAttribution" TEXT,
    "rightsStatus" TEXT NOT NULL DEFAULT 'Original FluentPath content',
    "sourceRecords" JSONB,
    "status" "ContentStatus" NOT NULL DEFAULT 'PUBLISHED',
    "imageUrl" TEXT,
    "source" TEXT,
    "isIeltsStyle" BOOLEAN NOT NULL DEFAULT false,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "reading_passages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_exercises" (
    "id" TEXT NOT NULL,
    "passageId" TEXT NOT NULL,
    "type" "ExerciseType" NOT NULL,
    "question" TEXT NOT NULL,
    "options" JSONB,
    "answer" TEXT NOT NULL,
    "explanation" TEXT,
    "orderIndex" INTEGER NOT NULL,

    CONSTRAINT "reading_exercises_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_passage_versions" (
    "id" TEXT NOT NULL,
    "passageId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "snapshot" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reading_passage_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "passage_annotations" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "passageId" TEXT NOT NULL,
    "startIndex" INTEGER NOT NULL,
    "endIndex" INTEGER NOT NULL,
    "selectedText" TEXT NOT NULL,
    "color" TEXT DEFAULT 'yellow',
    "noteText" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "passage_annotations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_notes" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "passageId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reading_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_questions" (
    "id" TEXT NOT NULL,
    "passageId" TEXT NOT NULL,
    "type" "ExerciseType" NOT NULL,
    "question" TEXT NOT NULL,
    "explanation" TEXT,
    "targetSkill" TEXT,
    "cefrLevel" "CefrLevel" NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "reading_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_answer_options" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    "distractorRationale" TEXT,
    "orderIndex" INTEGER NOT NULL,

    CONSTRAINT "reading_answer_options_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_attempts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "passageId" TEXT NOT NULL,
    "score" DOUBLE PRECISION,
    "maxScore" DOUBLE PRECISION,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "isIeltsMock" BOOLEAN NOT NULL DEFAULT false,
    "activeTime" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "reading_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_responses" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "userAnswer" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "feedback" TEXT,

    CONSTRAINT "reading_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "word_lookup_cache" (
    "id" TEXT NOT NULL,
    "word" TEXT NOT NULL,
    "lemma" TEXT NOT NULL,
    "partOfSpeech" TEXT NOT NULL,
    "sense" TEXT NOT NULL,
    "contextHash" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "result" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "word_lookup_cache_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_passage_bookmarks" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "passageId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_passage_bookmarks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flashcard_decks" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isAuto" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flashcard_decks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flashcards" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "deckId" TEXT NOT NULL,
    "type" "FlashcardType" NOT NULL,
    "sourceType" "FlashcardSourceType" NOT NULL DEFAULT 'CUSTOM',
    "sourceId" TEXT,
    "sourceSenseId" TEXT,
    "vocabularyWordId" TEXT,
    "vocabularySenseId" TEXT,
    "verbId" TEXT,
    "front" TEXT NOT NULL,
    "back" TEXT NOT NULL,
    "clozeText" TEXT,
    "hint" TEXT,
    "imageUrl" TEXT,
    "context" JSONB,
    "tags" TEXT[],
    "duplicateKey" TEXT NOT NULL,
    "suspended" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flashcards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flashcard_review_states" (
    "id" TEXT NOT NULL,
    "cardId" TEXT NOT NULL,
    "due" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "stability" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "difficulty" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "elapsedDays" INTEGER NOT NULL DEFAULT 0,
    "scheduledDays" INTEGER NOT NULL DEFAULT 0,
    "learningSteps" INTEGER NOT NULL DEFAULT 0,
    "reps" INTEGER NOT NULL DEFAULT 0,
    "lapses" INTEGER NOT NULL DEFAULT 0,
    "state" INTEGER NOT NULL DEFAULT 0,
    "lastRating" "DifficultyRating",
    "lastReview" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flashcard_review_states_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flashcard_reviews" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "cardId" TEXT NOT NULL,
    "rating" "DifficultyRating" NOT NULL,
    "reviewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "elapsedDays" INTEGER NOT NULL,
    "scheduledDays" INTEGER NOT NULL,
    "stateBefore" JSONB NOT NULL,
    "stateAfter" JSONB NOT NULL,
    "idempotencyKey" TEXT NOT NULL,

    CONSTRAINT "flashcard_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flashcard_review_undos" (
    "id" TEXT NOT NULL,
    "reviewId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flashcard_review_undos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "writing_tasks" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "testType" TEXT NOT NULL,
    "taskNumber" INTEGER,
    "taskFamily" TEXT,
    "title" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "minimumWords" INTEGER,
    "recommendedMinutes" INTEGER,
    "sourceType" TEXT,
    "assetId" TEXT,
    "groundTruthJson" JSONB,
    "requirementsJson" JSONB,
    "createdBy" TEXT,
    "reviewedBy" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "writing_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "writing_drafts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "taskVersion" INTEGER NOT NULL,
    "tiptapJson" JSONB,
    "plainText" TEXT NOT NULL DEFAULT '',
    "sanitizedHtml" TEXT,
    "wordCount" INTEGER NOT NULL DEFAULT 0,
    "localRevision" INTEGER NOT NULL DEFAULT 0,
    "serverRevision" INTEGER NOT NULL DEFAULT 0,
    "lastSavedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "writing_drafts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "writing_submissions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "taskVersion" INTEGER NOT NULL,
    "draftId" TEXT,
    "plainTextSnapshot" TEXT NOT NULL,
    "tiptapJsonSnapshot" JSONB,
    "submissionHash" TEXT NOT NULL,
    "effectiveWordCount" INTEGER NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "timeUsedSeconds" INTEGER NOT NULL,
    "mode" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING_ASSESSMENT',

    CONSTRAINT "writing_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "writing_assessments" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "schemaVersion" TEXT NOT NULL DEFAULT '1.0',
    "rubricVersion" TEXT NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "assessmentJson" JSONB NOT NULL,
    "taskPracticeBand" DOUBLE PRECISION,
    "confidence" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "latencyMs" INTEGER,
    "usageJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "writing_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "writing_errors" (
    "id" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "startOffset" INTEGER NOT NULL,
    "endOffset" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "original" TEXT NOT NULL,
    "correction" TEXT,
    "explanation" TEXT NOT NULL,
    "relatedLessonId" TEXT,
    "learnerStatus" TEXT NOT NULL DEFAULT 'NEW',

    CONSTRAINT "writing_errors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "writing_revisions" (
    "id" TEXT NOT NULL,
    "originalSubmissionId" TEXT NOT NULL,
    "revisedSubmissionId" TEXT NOT NULL,
    "comparisonJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "writing_revisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audio_assets" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT,
    "bucket" TEXT NOT NULL,
    "objectPath" TEXT NOT NULL,
    "accessLevel" "AudioAccessLevel" NOT NULL DEFAULT 'PRIVATE_LEARNING',
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER,
    "durationMs" INTEGER,
    "checksum" TEXT,
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'LICENSED',
    "rightsSummary" TEXT NOT NULL,
    "attribution" TEXT,
    "voiceAccent" TEXT,
    "voiceRegion" TEXT,
    "voiceName" TEXT,
    "speakerCount" INTEGER NOT NULL DEFAULT 1,
    "sourceMetadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "audio_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transcript_segments" (
    "id" TEXT NOT NULL,
    "audioAssetId" TEXT,
    "listeningVersionId" TEXT,
    "speechTranscriptId" TEXT,
    "speakerLabel" TEXT,
    "startMs" INTEGER NOT NULL,
    "endMs" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,

    CONSTRAINT "transcript_segments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "listening_activities" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "cefrLevel" "CefrLevel" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "setting" TEXT NOT NULL,
    "objectives" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isIeltsStyle" BOOLEAN NOT NULL DEFAULT false,
    "ieltsSection" INTEGER,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "createdBy" TEXT,
    "reviewedBy" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "listening_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "listening_activity_versions" (
    "id" TEXT NOT NULL,
    "activityId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "audioAssetId" TEXT NOT NULL,
    "durationMs" INTEGER NOT NULL,
    "transcript" TEXT NOT NULL,
    "transcriptPolicy" TEXT NOT NULL DEFAULT 'visible_after_first_listen',
    "captionsKind" TEXT NOT NULL DEFAULT 'learning',
    "speakerMetadata" JSONB NOT NULL,
    "sourceRecords" JSONB,
    "publicationNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "listening_activity_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "listening_questions" (
    "id" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "type" "ListeningQuestionType" NOT NULL,
    "prompt" TEXT NOT NULL,
    "instructions" TEXT,
    "options" JSONB,
    "answerKey" JSONB NOT NULL,
    "points" INTEGER NOT NULL DEFAULT 1,
    "wordLimit" INTEGER,
    "segmentStartMs" INTEGER,
    "segmentEndMs" INTEGER,
    "targetSkill" TEXT,
    "explanation" TEXT,
    "orderIndex" INTEGER NOT NULL,

    CONSTRAINT "listening_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "listening_attempts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "activityId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "score" DOUBLE PRECISION,
    "maxScore" DOUBLE PRECISION,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "activeTimeSeconds" INTEGER NOT NULL DEFAULT 0,
    "playbackEvents" JSONB,
    "isIeltsPractice" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "listening_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "listening_responses" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "userAnswer" JSONB NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "earnedPoints" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "feedback" TEXT,
    "evidence" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "listening_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "speaking_tasks" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "cefrLevel" "CefrLevel" NOT NULL,
    "mode" "SpeakingMode" NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "speaking_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "speaking_task_versions" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "prompt" TEXT NOT NULL,
    "preparationSeconds" INTEGER NOT NULL DEFAULT 0,
    "responseSeconds" INTEGER NOT NULL DEFAULT 120,
    "imageUrl" TEXT,
    "referenceAudioId" TEXT,
    "rolePlayJson" JSONB,
    "rubricMode" TEXT NOT NULL DEFAULT 'cefr_practice',
    "relatedLessonIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sourceRecords" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "speaking_task_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "speaking_submissions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "taskVersionId" TEXT NOT NULL,
    "taskVersion" INTEGER NOT NULL,
    "status" "SpeakingSubmissionStatus" NOT NULL DEFAULT 'DRAFT',
    "audioAssetId" TEXT,
    "storageBucket" TEXT NOT NULL DEFAULT 'speaking-recordings',
    "storagePath" TEXT,
    "uploadTokenHash" TEXT,
    "uploadExpiresAt" TIMESTAMP(3),
    "mimeType" TEXT,
    "sizeBytes" INTEGER,
    "durationMs" INTEGER,
    "consentToRecord" BOOLEAN NOT NULL DEFAULT false,
    "retentionDays" INTEGER NOT NULL DEFAULT 30,
    "deleteAudioAfter" TIMESTAMP(3),
    "transcriptEditable" BOOLEAN NOT NULL DEFAULT true,
    "learnerTranscriptCorrection" TEXT,
    "failureReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "uploadedAt" TIMESTAMP(3),
    "submittedAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "speaking_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "speech_transcripts" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "transcript" TEXT NOT NULL,
    "confidence" DOUBLE PRECISION,
    "language" TEXT NOT NULL DEFAULT 'en',
    "wordTimestamps" JSONB,
    "flaggedByLearner" BOOLEAN NOT NULL DEFAULT false,
    "learnerCorrection" TEXT,
    "transcriptErrorNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "speech_transcripts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "speaking_assessments" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "schemaVersion" TEXT NOT NULL DEFAULT '1.0',
    "rubricVersion" TEXT NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "assessmentJson" JSONB NOT NULL,
    "audioQuality" "AudioQualityStatus" NOT NULL,
    "pronunciationAssessed" BOOLEAN NOT NULL DEFAULT false,
    "practiceBand" DOUBLE PRECISION,
    "confidence" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "latencyMs" INTEGER,
    "usageJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "speaking_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "speaking_feedback_reports" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "reportJson" JSONB NOT NULL,
    "disputeStatus" TEXT NOT NULL DEFAULT 'none',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "speaking_feedback_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_tests" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "testType" "IeltsType" NOT NULL,
    "mode" "IeltsContentMode" NOT NULL,
    "description" TEXT,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'LICENSED',
    "rightsSummary" TEXT NOT NULL,
    "createdBy" TEXT,
    "reviewedBy" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ielts_tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_test_versions" (
    "id" TEXT NOT NULL,
    "testId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "publicationDate" TIMESTAMP(3),
    "reviewer" TEXT,
    "sourceMetadata" JSONB,
    "integrityPolicy" JSONB NOT NULL,
    "contentSnapshot" JSONB NOT NULL,
    "listeningShared" BOOLEAN NOT NULL DEFAULT true,
    "speakingShared" BOOLEAN NOT NULL DEFAULT true,
    "academicGeneralSeparated" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ielts_test_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_sections" (
    "id" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "skill" "IeltsSection" NOT NULL,
    "sectionNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "instructions" TEXT NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "orderIndex" INTEGER NOT NULL,

    CONSTRAINT "ielts_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_tasks" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "instructions" TEXT NOT NULL,
    "taskType" TEXT NOT NULL,
    "prompt" TEXT,
    "passageTitle" TEXT,
    "passageText" TEXT,
    "transcript" TEXT,
    "visualData" JSONB,
    "sourceMetadata" JSONB,
    "orderIndex" INTEGER NOT NULL,

    CONSTRAINT "ielts_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_questions" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "questionNumber" INTEGER NOT NULL,
    "type" "IeltsQuestionKind" NOT NULL,
    "prompt" TEXT NOT NULL,
    "instructions" TEXT NOT NULL,
    "options" JSONB,
    "displayData" JSONB,
    "answerKey" JSONB NOT NULL,
    "wordLimit" INTEGER,
    "points" INTEGER NOT NULL DEFAULT 1,
    "questionTypeTag" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,

    CONSTRAINT "ielts_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_answer_rules" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "ruleKind" TEXT NOT NULL,
    "maxWords" INTEGER,
    "acceptedAnswers" JSONB NOT NULL,
    "caseSensitive" BOOLEAN NOT NULL DEFAULT false,
    "ignorePunctuation" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,

    CONSTRAINT "ielts_answer_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_conversion_tables" (
    "id" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "skill" "IeltsSection" NOT NULL,
    "testType" "IeltsType" NOT NULL,
    "tableVersion" INTEGER NOT NULL DEFAULT 1,
    "conversionRows" JSONB NOT NULL,
    "rationale" TEXT NOT NULL,
    "reviewer" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ielts_conversion_tables_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_attempts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "testId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "status" "IeltsAttemptStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "testType" "IeltsType" NOT NULL,
    "mode" "IeltsContentMode" NOT NULL,
    "lockedExamMode" BOOLEAN NOT NULL DEFAULT false,
    "assistanceBlocked" JSONB NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "lastAutosavedAt" TIMESTAMP(3),
    "submittedAt" TIMESTAMP(3),
    "networkEvents" JSONB,
    "clientState" JSONB,
    "immutableAfterSubmit" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ielts_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_section_attempts" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "skill" "IeltsSection" NOT NULL,
    "status" "IeltsAttemptStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "submittedAt" TIMESTAMP(3),
    "elapsedSeconds" INTEGER NOT NULL DEFAULT 0,
    "flaggedQuestions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "unansweredCount" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ielts_section_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_responses" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "userAnswer" JSONB NOT NULL,
    "autosaveRevision" INTEGER NOT NULL DEFAULT 1,
    "flagged" BOOLEAN NOT NULL DEFAULT false,
    "isCorrect" BOOLEAN,
    "earnedPoints" DOUBLE PRECISION,
    "evidence" JSONB,
    "timeSpentSeconds" INTEGER NOT NULL DEFAULT 0,
    "savedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ielts_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_results" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "resultJson" JSONB NOT NULL,
    "listeningBand" DOUBLE PRECISION,
    "readingBand" DOUBLE PRECISION,
    "writingBand" DOUBLE PRECISION,
    "speakingBand" DOUBLE PRECISION,
    "overallBand" DOUBLE PRECISION,
    "readinessScore" INTEGER NOT NULL,
    "confidence" TEXT NOT NULL,
    "unofficialNotice" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ielts_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_strategy_lessons" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "skill" TEXT NOT NULL,
    "testType" "IeltsType",
    "summary" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "minutes" INTEGER NOT NULL,
    "sourceMetadata" JSONB,
    "status" "ContentStatus" NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ielts_strategy_lessons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_readiness_snapshots" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "testType" "IeltsType" NOT NULL,
    "targetBand" DOUBLE PRECISION,
    "readinessScore" INTEGER NOT NULL,
    "latestOverallBand" DOUBLE PRECISION,
    "weakQuestionTypes" TEXT[],
    "timingIssues" TEXT[],
    "recommendedNextPractice" TEXT[],
    "snapshotJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ielts_readiness_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_mock_tests" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "difficulty" "CefrLevel" NOT NULL,
    "sections" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ielts_mock_tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_mock_attempts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mockTestId" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "scores" JSONB,
    "bandScore" DOUBLE PRECISION,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "ielts_mock_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mistake_bank_entries" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "skill" "Skill" NOT NULL,
    "context" TEXT NOT NULL,
    "userAnswer" TEXT NOT NULL,
    "correctAnswer" TEXT NOT NULL,
    "explanation" TEXT,
    "reviewed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mistake_bank_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "phrasebook_entries" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "phrase" TEXT NOT NULL,
    "meaning" TEXT,
    "example" TEXT,
    "context" TEXT,
    "tags" TEXT[],
    "savedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "phrasebook_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achievements" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "xpReward" INTEGER NOT NULL DEFAULT 50,
    "condition" JSONB NOT NULL,
    "rarity" TEXT NOT NULL DEFAULT 'common',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_achievements" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "achievementId" TEXT NOT NULL,
    "earnedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_tutor_sessions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT,
    "messages" JSONB NOT NULL,
    "context" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_tutor_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_events" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "eventType" "AnalyticsEventType" NOT NULL,
    "module" "AnalyticsModule" NOT NULL,
    "sourceId" TEXT NOT NULL,
    "sourceVersion" INTEGER NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "durationSeconds" INTEGER,
    "score" DOUBLE PRECISION,
    "skillTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "conceptTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "metadata" JSONB NOT NULL,
    "correctionOfId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "learning_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_daily_rollups" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "timezone" TEXT NOT NULL,
    "activeStudySeconds" INTEGER NOT NULL DEFAULT 0,
    "completedActivities" INTEGER NOT NULL DEFAULT 0,
    "dailyPlanCompletion" DOUBLE PRECISION,
    "xpEarned" INTEGER NOT NULL DEFAULT 0,
    "streakDay" BOOLEAN NOT NULL DEFAULT false,
    "moduleBreakdown" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "analytics_daily_rollups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skill_snapshots" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "skill" "Skill" NOT NULL,
    "cefrEstimate" "CefrLevel",
    "performanceJson" JSONB NOT NULL,
    "confidence" TEXT NOT NULL,
    "evidenceCount" INTEGER NOT NULL,
    "snapshotAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "skill_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "concept_mastery_snapshots" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "conceptId" TEXT NOT NULL,
    "lessonId" TEXT,
    "masteryState" "MasteryState" NOT NULL,
    "masteryScore" DOUBLE PRECISION NOT NULL,
    "confidence" TEXT NOT NULL,
    "evidenceCount" INTEGER NOT NULL,
    "recentTrend" "AnalyticsTrend" NOT NULL,
    "snapshotAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "concept_mastery_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "weak_spots" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "skill" TEXT NOT NULL,
    "conceptId" TEXT,
    "severity" "WeakSpotSeverity" NOT NULL,
    "confidence" TEXT NOT NULL,
    "evidenceCount" INTEGER NOT NULL,
    "recentTrend" "AnalyticsTrend" NOT NULL,
    "reasons" TEXT[],
    "recommendedActions" TEXT[],
    "relatedLessons" JSONB NOT NULL,
    "sourceEventIds" TEXT[],
    "status" TEXT NOT NULL DEFAULT 'active',
    "calculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "weak_spots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "insight_snapshots" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dateRangeStart" TIMESTAMP(3) NOT NULL,
    "dateRangeEnd" TIMESTAMP(3) NOT NULL,
    "insightJson" JSONB NOT NULL,
    "weakSpotIds" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "insight_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tutor_threads" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "privacyMode" TEXT NOT NULL DEFAULT 'minimal_context',
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tutor_threads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tutor_messages" (
    "id" TEXT NOT NULL,
    "threadId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "mode" "TutorMode",
    "content" TEXT NOT NULL,
    "structuredJson" JSONB,
    "promptVersion" TEXT,
    "tokenEstimate" INTEGER NOT NULL DEFAULT 0,
    "costEstimate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "tutor_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tutor_context_summaries" (
    "id" TEXT NOT NULL,
    "threadId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "summaryJson" JSONB NOT NULL,
    "messageCount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tutor_context_summaries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tutor_actions" (
    "id" TEXT NOT NULL,
    "threadId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "actionType" TEXT NOT NULL,
    "targetId" TEXT,
    "label" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'suggested',
    "payload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tutor_actions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_settings" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "ai_usage_logs" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "feature" TEXT NOT NULL,
    "tokensIn" INTEGER NOT NULL DEFAULT 0,
    "tokensOut" INTEGER NOT NULL DEFAULT 0,
    "cost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_usage_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_role_assignments" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "AdminRole" NOT NULL,
    "grantedBy" TEXT NOT NULL,
    "reason" TEXT,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_role_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_audit_logs" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'success',
    "summary" TEXT NOT NULL,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_content_items" (
    "id" TEXT NOT NULL,
    "domain" "AdminContentDomain" NOT NULL,
    "sourceModel" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT,
    "currentVersion" INTEGER NOT NULL DEFAULT 1,
    "status" "EditorialStatus" NOT NULL DEFAULT 'DRAFT',
    "ownerId" TEXT NOT NULL,
    "reviewerId" TEXT,
    "scheduledAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),
    "translationStatus" TEXT NOT NULL DEFAULT 'not_started',
    "accessibilityStatus" TEXT NOT NULL DEFAULT 'unknown',
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'PERMISSION_REQUIRED',
    "duplicateFingerprint" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_content_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_content_versions" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "status" "EditorialStatus" NOT NULL DEFAULT 'DRAFT',
    "snapshot" JSONB NOT NULL,
    "validation" JSONB NOT NULL DEFAULT '{}',
    "createdBy" TEXT NOT NULL,
    "immutable" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_content_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_reviewer_comments" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "authorId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_reviewer_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_source_rights_records" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "publisher" TEXT NOT NULL,
    "url" TEXT,
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'PERMISSION_REQUIRED',
    "licence" TEXT,
    "purpose" TEXT NOT NULL,
    "evidence" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_source_rights_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_media_assets" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "accessLevel" TEXT NOT NULL DEFAULT 'private',
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'PERMISSION_REQUIRED',
    "altText" TEXT,
    "transcript" TEXT,
    "durationSeconds" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_translation_records" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'missing',
    "sourceVersion" INTEGER NOT NULL,
    "translatedVersion" INTEGER,
    "reviewerId" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_translation_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_bulk_import_jobs" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "domain" "AdminContentDomain" NOT NULL,
    "dryRun" BOOLEAN NOT NULL DEFAULT true,
    "status" TEXT NOT NULL DEFAULT 'validated',
    "rowCount" INTEGER NOT NULL DEFAULT 0,
    "errors" JSONB NOT NULL DEFAULT '[]',
    "duplicates" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_bulk_import_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_prompt_templates" (
    "id" TEXT NOT NULL,
    "feature" "AiOpsFeature" NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "status" "AiOpsStatus" NOT NULL DEFAULT 'DRAFT',
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_prompt_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_prompt_version_records" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "privatePrompt" TEXT NOT NULL,
    "schemaVersion" TEXT NOT NULL,
    "structuredOutputSchema" JSONB NOT NULL,
    "modelCompatibility" TEXT[],
    "status" "AiOpsStatus" NOT NULL DEFAULT 'DRAFT',
    "rolloutPercentage" INTEGER NOT NULL DEFAULT 0,
    "rollbackVersion" INTEGER,
    "testResults" JSONB NOT NULL DEFAULT '{}',
    "createdBy" TEXT NOT NULL,
    "reviewedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_prompt_version_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_model_aliases" (
    "id" TEXT NOT NULL,
    "feature" "AiOpsFeature" NOT NULL,
    "alias" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "modelId" TEXT NOT NULL,
    "timeoutMs" INTEGER NOT NULL DEFAULT 15000,
    "maxOutputTokens" INTEGER NOT NULL DEFAULT 1200,
    "temperature" DOUBLE PRECISION NOT NULL DEFAULT 0.2,
    "dailyLimit" INTEGER NOT NULL DEFAULT 1000,
    "userLimit" INTEGER NOT NULL DEFAULT 50,
    "fallbackAlias" TEXT,
    "rolloutPercentage" INTEGER NOT NULL DEFAULT 100,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "status" "AiOpsStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdBy" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_model_aliases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_ops_metrics" (
    "id" TEXT NOT NULL,
    "feature" "AiOpsFeature" NOT NULL,
    "alias" TEXT NOT NULL,
    "promptVersion" TEXT,
    "requestCount" INTEGER NOT NULL DEFAULT 0,
    "failureCount" INTEGER NOT NULL DEFAULT 0,
    "invalidSchemaCount" INTEGER NOT NULL DEFAULT 0,
    "averageLatencyMs" INTEGER NOT NULL DEFAULT 0,
    "cost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_ops_metrics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_data_workflow_requests" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" "AdminWorkflowKind" NOT NULL,
    "status" "AdminWorkflowStatus" NOT NULL DEFAULT 'REQUESTED',
    "requestedBy" TEXT NOT NULL,
    "approvedBy" TEXT,
    "completedAt" TIMESTAMP(3),
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_data_workflow_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_profiles_email_key" ON "user_profiles"("email");

-- CreateIndex
CREATE UNIQUE INDEX "cefr_skill_profiles_userId_key" ON "cefr_skill_profiles"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "placement_responses_attemptId_questionId_key" ON "placement_responses"("attemptId", "questionId");

-- CreateIndex
CREATE UNIQUE INDEX "placement_tests_slug_key" ON "placement_tests"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "placement_test_versions_testId_version_key" ON "placement_test_versions"("testId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "daily_plans_userId_date_key" ON "daily_plans"("userId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "grammar_courses_slug_key" ON "grammar_courses"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "grammar_lessons_slug_key" ON "grammar_lessons"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "grammar_lesson_versions_lessonId_version_key" ON "grammar_lesson_versions"("lessonId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "grammar_concepts_name_key" ON "grammar_concepts"("name");

-- CreateIndex
CREATE UNIQUE INDEX "mastery_records_userId_lessonId_key" ON "mastery_records"("userId", "lessonId");

-- CreateIndex
CREATE UNIQUE INDEX "ai_prompt_versions_purpose_key" ON "ai_prompt_versions"("purpose");

-- CreateIndex
CREATE UNIQUE INDEX "lesson_completions_userId_lessonSlug_key" ON "lesson_completions"("userId", "lessonSlug");

-- CreateIndex
CREATE UNIQUE INDEX "vocabulary_words_slug_key" ON "vocabulary_words"("slug");

-- CreateIndex
CREATE INDEX "vocabulary_words_cefrLevel_partOfSpeech_idx" ON "vocabulary_words"("cefrLevel", "partOfSpeech");

-- CreateIndex
CREATE INDEX "vocabulary_words_lemma_idx" ON "vocabulary_words"("lemma");

-- CreateIndex
CREATE INDEX "vocabulary_words_frequencyRank_idx" ON "vocabulary_words"("frequencyRank");

-- CreateIndex
CREATE INDEX "vocabulary_senses_cefrLevel_idx" ON "vocabulary_senses"("cefrLevel");

-- CreateIndex
CREATE UNIQUE INDEX "vocabulary_senses_entryId_senseNumber_key" ON "vocabulary_senses"("entryId", "senseNumber");

-- CreateIndex
CREATE INDEX "saved_words_userId_masteryState_idx" ON "saved_words"("userId", "masteryState");

-- CreateIndex
CREATE UNIQUE INDEX "saved_words_userId_wordId_key" ON "saved_words"("userId", "wordId");

-- CreateIndex
CREATE UNIQUE INDEX "verbs_slug_key" ON "verbs"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "verbs_base_key" ON "verbs"("base");

-- CreateIndex
CREATE INDEX "verbs_cefrLevel_regularity_idx" ON "verbs"("cefrLevel", "regularity");

-- CreateIndex
CREATE INDEX "verbs_transitivity_idx" ON "verbs"("transitivity");

-- CreateIndex
CREATE UNIQUE INDEX "phrasal_verbs_verbId_phrasal_key" ON "phrasal_verbs"("verbId", "phrasal");

-- CreateIndex
CREATE UNIQUE INDEX "reading_passages_slug_key" ON "reading_passages"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "reading_passage_versions_passageId_version_key" ON "reading_passage_versions"("passageId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "reading_responses_attemptId_questionId_key" ON "reading_responses"("attemptId", "questionId");

-- CreateIndex
CREATE UNIQUE INDEX "word_lookup_cache_word_lemma_sense_contextHash_language_key" ON "word_lookup_cache"("word", "lemma", "sense", "contextHash", "language");

-- CreateIndex
CREATE UNIQUE INDEX "user_passage_bookmarks_userId_passageId_key" ON "user_passage_bookmarks"("userId", "passageId");

-- CreateIndex
CREATE UNIQUE INDEX "flashcard_decks_userId_name_key" ON "flashcard_decks"("userId", "name");

-- CreateIndex
CREATE INDEX "flashcards_userId_type_idx" ON "flashcards"("userId", "type");

-- CreateIndex
CREATE INDEX "flashcards_deckId_idx" ON "flashcards"("deckId");

-- CreateIndex
CREATE UNIQUE INDEX "flashcards_userId_duplicateKey_key" ON "flashcards"("userId", "duplicateKey");

-- CreateIndex
CREATE UNIQUE INDEX "flashcard_review_states_cardId_key" ON "flashcard_review_states"("cardId");

-- CreateIndex
CREATE INDEX "flashcard_review_states_due_idx" ON "flashcard_review_states"("due");

-- CreateIndex
CREATE INDEX "flashcard_reviews_userId_reviewedAt_idx" ON "flashcard_reviews"("userId", "reviewedAt");

-- CreateIndex
CREATE UNIQUE INDEX "flashcard_reviews_userId_idempotencyKey_key" ON "flashcard_reviews"("userId", "idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "flashcard_review_undos_reviewId_key" ON "flashcard_review_undos"("reviewId");

-- CreateIndex
CREATE INDEX "flashcard_review_undos_userId_createdAt_idx" ON "flashcard_review_undos"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "writing_tasks_slug_key" ON "writing_tasks"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "writing_drafts_userId_taskId_key" ON "writing_drafts"("userId", "taskId");

-- CreateIndex
CREATE UNIQUE INDEX "audio_assets_objectPath_key" ON "audio_assets"("objectPath");

-- CreateIndex
CREATE INDEX "audio_assets_ownerId_accessLevel_idx" ON "audio_assets"("ownerId", "accessLevel");

-- CreateIndex
CREATE INDEX "transcript_segments_listeningVersionId_orderIndex_idx" ON "transcript_segments"("listeningVersionId", "orderIndex");

-- CreateIndex
CREATE INDEX "transcript_segments_speechTranscriptId_orderIndex_idx" ON "transcript_segments"("speechTranscriptId", "orderIndex");

-- CreateIndex
CREATE UNIQUE INDEX "listening_activities_slug_key" ON "listening_activities"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "listening_activity_versions_activityId_version_key" ON "listening_activity_versions"("activityId", "version");

-- CreateIndex
CREATE INDEX "listening_questions_versionId_orderIndex_idx" ON "listening_questions"("versionId", "orderIndex");

-- CreateIndex
CREATE INDEX "listening_attempts_userId_activityId_startedAt_idx" ON "listening_attempts"("userId", "activityId", "startedAt");

-- CreateIndex
CREATE UNIQUE INDEX "listening_responses_attemptId_questionId_key" ON "listening_responses"("attemptId", "questionId");

-- CreateIndex
CREATE UNIQUE INDEX "speaking_tasks_slug_key" ON "speaking_tasks"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "speaking_task_versions_taskId_version_key" ON "speaking_task_versions"("taskId", "version");

-- CreateIndex
CREATE INDEX "speaking_submissions_userId_status_createdAt_idx" ON "speaking_submissions"("userId", "status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "speech_transcripts_submissionId_key" ON "speech_transcripts"("submissionId");

-- CreateIndex
CREATE INDEX "speaking_assessments_submissionId_createdAt_idx" ON "speaking_assessments"("submissionId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ielts_tests_slug_key" ON "ielts_tests"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "ielts_test_versions_testId_version_key" ON "ielts_test_versions"("testId", "version");

-- CreateIndex
CREATE INDEX "ielts_sections_versionId_orderIndex_idx" ON "ielts_sections"("versionId", "orderIndex");

-- CreateIndex
CREATE INDEX "ielts_tasks_sectionId_orderIndex_idx" ON "ielts_tasks"("sectionId", "orderIndex");

-- CreateIndex
CREATE INDEX "ielts_questions_taskId_orderIndex_idx" ON "ielts_questions"("taskId", "orderIndex");

-- CreateIndex
CREATE UNIQUE INDEX "ielts_conversion_tables_versionId_skill_testType_tableVersi_key" ON "ielts_conversion_tables"("versionId", "skill", "testType", "tableVersion");

-- CreateIndex
CREATE INDEX "ielts_attempts_userId_status_startedAt_idx" ON "ielts_attempts"("userId", "status", "startedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ielts_section_attempts_attemptId_sectionId_key" ON "ielts_section_attempts"("attemptId", "sectionId");

-- CreateIndex
CREATE UNIQUE INDEX "ielts_responses_attemptId_questionId_key" ON "ielts_responses"("attemptId", "questionId");

-- CreateIndex
CREATE UNIQUE INDEX "ielts_results_attemptId_key" ON "ielts_results"("attemptId");

-- CreateIndex
CREATE UNIQUE INDEX "ielts_strategy_lessons_slug_key" ON "ielts_strategy_lessons"("slug");

-- CreateIndex
CREATE INDEX "ielts_readiness_snapshots_userId_testType_createdAt_idx" ON "ielts_readiness_snapshots"("userId", "testType", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "achievements_slug_key" ON "achievements"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "user_achievements_userId_achievementId_key" ON "user_achievements"("userId", "achievementId");

-- CreateIndex
CREATE UNIQUE INDEX "learning_events_idempotencyKey_key" ON "learning_events"("idempotencyKey");

-- CreateIndex
CREATE INDEX "learning_events_userId_eventType_occurredAt_idx" ON "learning_events"("userId", "eventType", "occurredAt");

-- CreateIndex
CREATE INDEX "learning_events_userId_module_occurredAt_idx" ON "learning_events"("userId", "module", "occurredAt");

-- CreateIndex
CREATE UNIQUE INDEX "analytics_daily_rollups_userId_date_key" ON "analytics_daily_rollups"("userId", "date");

-- CreateIndex
CREATE INDEX "skill_snapshots_userId_skill_snapshotAt_idx" ON "skill_snapshots"("userId", "skill", "snapshotAt");

-- CreateIndex
CREATE INDEX "concept_mastery_snapshots_userId_conceptId_snapshotAt_idx" ON "concept_mastery_snapshots"("userId", "conceptId", "snapshotAt");

-- CreateIndex
CREATE INDEX "weak_spots_userId_skill_status_calculatedAt_idx" ON "weak_spots"("userId", "skill", "status", "calculatedAt");

-- CreateIndex
CREATE INDEX "insight_snapshots_userId_createdAt_idx" ON "insight_snapshots"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "tutor_threads_userId_updatedAt_idx" ON "tutor_threads"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "tutor_messages_userId_threadId_createdAt_idx" ON "tutor_messages"("userId", "threadId", "createdAt");

-- CreateIndex
CREATE INDEX "tutor_context_summaries_userId_threadId_createdAt_idx" ON "tutor_context_summaries"("userId", "threadId", "createdAt");

-- CreateIndex
CREATE INDEX "tutor_actions_userId_threadId_createdAt_idx" ON "tutor_actions"("userId", "threadId", "createdAt");

-- CreateIndex
CREATE INDEX "admin_role_assignments_userId_role_idx" ON "admin_role_assignments"("userId", "role");

-- CreateIndex
CREATE UNIQUE INDEX "admin_role_assignments_userId_role_revokedAt_key" ON "admin_role_assignments"("userId", "role", "revokedAt");

-- CreateIndex
CREATE INDEX "admin_audit_logs_actorId_action_createdAt_idx" ON "admin_audit_logs"("actorId", "action", "createdAt");

-- CreateIndex
CREATE INDEX "admin_audit_logs_targetType_targetId_idx" ON "admin_audit_logs"("targetType", "targetId");

-- CreateIndex
CREATE INDEX "admin_content_items_domain_status_idx" ON "admin_content_items"("domain", "status");

-- CreateIndex
CREATE INDEX "admin_content_items_duplicateFingerprint_idx" ON "admin_content_items"("duplicateFingerprint");

-- CreateIndex
CREATE UNIQUE INDEX "admin_content_items_domain_sourceId_key" ON "admin_content_items"("domain", "sourceId");

-- CreateIndex
CREATE UNIQUE INDEX "admin_content_versions_itemId_version_key" ON "admin_content_versions"("itemId", "version");

-- CreateIndex
CREATE INDEX "admin_reviewer_comments_itemId_version_idx" ON "admin_reviewer_comments"("itemId", "version");

-- CreateIndex
CREATE INDEX "admin_source_rights_records_itemId_idx" ON "admin_source_rights_records"("itemId");

-- CreateIndex
CREATE INDEX "admin_media_assets_ownerId_createdAt_idx" ON "admin_media_assets"("ownerId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "admin_translation_records_itemId_locale_sourceVersion_key" ON "admin_translation_records"("itemId", "locale", "sourceVersion");

-- CreateIndex
CREATE INDEX "admin_bulk_import_jobs_actorId_domain_createdAt_idx" ON "admin_bulk_import_jobs"("actorId", "domain", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ai_prompt_templates_feature_name_key" ON "ai_prompt_templates"("feature", "name");

-- CreateIndex
CREATE UNIQUE INDEX "ai_prompt_version_records_templateId_version_key" ON "ai_prompt_version_records"("templateId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "ai_model_aliases_feature_alias_key" ON "ai_model_aliases"("feature", "alias");

-- CreateIndex
CREATE INDEX "ai_ops_metrics_feature_alias_createdAt_idx" ON "ai_ops_metrics"("feature", "alias", "createdAt");

-- CreateIndex
CREATE INDEX "admin_data_workflow_requests_userId_kind_status_idx" ON "admin_data_workflow_requests"("userId", "kind", "status");

-- AddForeignKey
ALTER TABLE "cefr_skill_profiles" ADD CONSTRAINT "cefr_skill_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "placement_questions" ADD CONSTRAINT "placement_questions_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "placement_test_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "placement_attempts" ADD CONSTRAINT "placement_attempts_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "placement_test_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "placement_responses" ADD CONSTRAINT "placement_responses_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "placement_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "placement_responses" ADD CONSTRAINT "placement_responses_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "placement_questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "placement_test_versions" ADD CONSTRAINT "placement_test_versions_testId_fkey" FOREIGN KEY ("testId") REFERENCES "placement_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_plans" ADD CONSTRAINT "daily_plans_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_modules" ADD CONSTRAINT "grammar_modules_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "grammar_courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_lessons" ADD CONSTRAINT "grammar_lessons_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "grammar_modules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_lesson_versions" ADD CONSTRAINT "grammar_lesson_versions_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "grammar_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lesson_sections" ADD CONSTRAINT "lesson_sections_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "grammar_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_lesson_concepts" ADD CONSTRAINT "grammar_lesson_concepts_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "grammar_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_lesson_concepts" ADD CONSTRAINT "grammar_lesson_concepts_conceptId_fkey" FOREIGN KEY ("conceptId") REFERENCES "grammar_concepts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_prerequisites" ADD CONSTRAINT "grammar_prerequisites_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "grammar_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_prerequisites" ADD CONSTRAINT "grammar_prerequisites_prerequisiteId_fkey" FOREIGN KEY ("prerequisiteId") REFERENCES "grammar_lessons"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_templates" ADD CONSTRAINT "exercise_templates_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "grammar_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_templates" ADD CONSTRAINT "exercise_templates_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "lesson_sections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "exercise_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "answer_options" ADD CONSTRAINT "answer_options_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acceptable_answers" ADD CONSTRAINT "acceptable_answers_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_answer_feedback" ADD CONSTRAINT "grammar_answer_feedback_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "grammar_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_answer_feedback" ADD CONSTRAINT "grammar_answer_feedback_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mastery_records" ADD CONSTRAINT "mastery_records_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "grammar_lessons"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_sources" ADD CONSTRAINT "content_sources_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "grammar_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_reviews" ADD CONSTRAINT "content_reviews_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "grammar_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lesson_completions" ADD CONSTRAINT "lesson_completions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_attempts" ADD CONSTRAINT "exercise_attempts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vocabulary_senses" ADD CONSTRAINT "vocabulary_senses_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "vocabulary_words"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_words" ADD CONSTRAINT "saved_words_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_words" ADD CONSTRAINT "saved_words_wordId_fkey" FOREIGN KEY ("wordId") REFERENCES "vocabulary_words"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phrasal_verbs" ADD CONSTRAINT "phrasal_verbs_verbId_fkey" FOREIGN KEY ("verbId") REFERENCES "verbs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_exercises" ADD CONSTRAINT "reading_exercises_passageId_fkey" FOREIGN KEY ("passageId") REFERENCES "reading_passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_passage_versions" ADD CONSTRAINT "reading_passage_versions_passageId_fkey" FOREIGN KEY ("passageId") REFERENCES "reading_passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "passage_annotations" ADD CONSTRAINT "passage_annotations_passageId_fkey" FOREIGN KEY ("passageId") REFERENCES "reading_passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_notes" ADD CONSTRAINT "reading_notes_passageId_fkey" FOREIGN KEY ("passageId") REFERENCES "reading_passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_questions" ADD CONSTRAINT "reading_questions_passageId_fkey" FOREIGN KEY ("passageId") REFERENCES "reading_passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_answer_options" ADD CONSTRAINT "reading_answer_options_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "reading_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_attempts" ADD CONSTRAINT "reading_attempts_passageId_fkey" FOREIGN KEY ("passageId") REFERENCES "reading_passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_responses" ADD CONSTRAINT "reading_responses_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "reading_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_responses" ADD CONSTRAINT "reading_responses_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "reading_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_passage_bookmarks" ADD CONSTRAINT "user_passage_bookmarks_passageId_fkey" FOREIGN KEY ("passageId") REFERENCES "reading_passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcard_decks" ADD CONSTRAINT "flashcard_decks_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcards" ADD CONSTRAINT "flashcards_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcards" ADD CONSTRAINT "flashcards_deckId_fkey" FOREIGN KEY ("deckId") REFERENCES "flashcard_decks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcards" ADD CONSTRAINT "flashcards_vocabularyWordId_fkey" FOREIGN KEY ("vocabularyWordId") REFERENCES "vocabulary_words"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcards" ADD CONSTRAINT "flashcards_vocabularySenseId_fkey" FOREIGN KEY ("vocabularySenseId") REFERENCES "vocabulary_senses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcards" ADD CONSTRAINT "flashcards_verbId_fkey" FOREIGN KEY ("verbId") REFERENCES "verbs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcard_review_states" ADD CONSTRAINT "flashcard_review_states_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES "flashcards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcard_reviews" ADD CONSTRAINT "flashcard_reviews_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcard_reviews" ADD CONSTRAINT "flashcard_reviews_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES "flashcards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcard_review_undos" ADD CONSTRAINT "flashcard_review_undos_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "flashcard_reviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "writing_drafts" ADD CONSTRAINT "writing_drafts_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "writing_tasks"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "writing_submissions" ADD CONSTRAINT "writing_submissions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "writing_submissions" ADD CONSTRAINT "writing_submissions_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "writing_tasks"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "writing_submissions" ADD CONSTRAINT "writing_submissions_draftId_fkey" FOREIGN KEY ("draftId") REFERENCES "writing_drafts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "writing_assessments" ADD CONSTRAINT "writing_assessments_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "writing_submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "writing_errors" ADD CONSTRAINT "writing_errors_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "writing_assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transcript_segments" ADD CONSTRAINT "transcript_segments_audioAssetId_fkey" FOREIGN KEY ("audioAssetId") REFERENCES "audio_assets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transcript_segments" ADD CONSTRAINT "transcript_segments_listeningVersionId_fkey" FOREIGN KEY ("listeningVersionId") REFERENCES "listening_activity_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transcript_segments" ADD CONSTRAINT "transcript_segments_speechTranscriptId_fkey" FOREIGN KEY ("speechTranscriptId") REFERENCES "speech_transcripts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listening_activity_versions" ADD CONSTRAINT "listening_activity_versions_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "listening_activities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listening_activity_versions" ADD CONSTRAINT "listening_activity_versions_audioAssetId_fkey" FOREIGN KEY ("audioAssetId") REFERENCES "audio_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listening_questions" ADD CONSTRAINT "listening_questions_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "listening_activity_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listening_attempts" ADD CONSTRAINT "listening_attempts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listening_attempts" ADD CONSTRAINT "listening_attempts_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "listening_activities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listening_attempts" ADD CONSTRAINT "listening_attempts_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "listening_activity_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listening_responses" ADD CONSTRAINT "listening_responses_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "listening_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listening_responses" ADD CONSTRAINT "listening_responses_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "listening_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "speaking_task_versions" ADD CONSTRAINT "speaking_task_versions_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "speaking_tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "speaking_submissions" ADD CONSTRAINT "speaking_submissions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "speaking_submissions" ADD CONSTRAINT "speaking_submissions_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "speaking_tasks"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "speaking_submissions" ADD CONSTRAINT "speaking_submissions_taskVersionId_fkey" FOREIGN KEY ("taskVersionId") REFERENCES "speaking_task_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "speaking_submissions" ADD CONSTRAINT "speaking_submissions_audioAssetId_fkey" FOREIGN KEY ("audioAssetId") REFERENCES "audio_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "speech_transcripts" ADD CONSTRAINT "speech_transcripts_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "speaking_submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "speaking_assessments" ADD CONSTRAINT "speaking_assessments_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "speaking_submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "speaking_feedback_reports" ADD CONSTRAINT "speaking_feedback_reports_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "speaking_submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_test_versions" ADD CONSTRAINT "ielts_test_versions_testId_fkey" FOREIGN KEY ("testId") REFERENCES "ielts_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_sections" ADD CONSTRAINT "ielts_sections_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "ielts_test_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_tasks" ADD CONSTRAINT "ielts_tasks_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "ielts_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_questions" ADD CONSTRAINT "ielts_questions_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "ielts_tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_answer_rules" ADD CONSTRAINT "ielts_answer_rules_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "ielts_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_conversion_tables" ADD CONSTRAINT "ielts_conversion_tables_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "ielts_test_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_attempts" ADD CONSTRAINT "ielts_attempts_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "ielts_test_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_section_attempts" ADD CONSTRAINT "ielts_section_attempts_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "ielts_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_section_attempts" ADD CONSTRAINT "ielts_section_attempts_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "ielts_sections"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_responses" ADD CONSTRAINT "ielts_responses_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "ielts_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_responses" ADD CONSTRAINT "ielts_responses_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "ielts_questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_results" ADD CONSTRAINT "ielts_results_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "ielts_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_mock_attempts" ADD CONSTRAINT "ielts_mock_attempts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_mock_attempts" ADD CONSTRAINT "ielts_mock_attempts_mockTestId_fkey" FOREIGN KEY ("mockTestId") REFERENCES "ielts_mock_tests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mistake_bank_entries" ADD CONSTRAINT "mistake_bank_entries_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "phrasebook_entries" ADD CONSTRAINT "phrasebook_entries_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_achievementId_fkey" FOREIGN KEY ("achievementId") REFERENCES "achievements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_tutor_sessions" ADD CONSTRAINT "ai_tutor_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admin_content_versions" ADD CONSTRAINT "admin_content_versions_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "admin_content_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admin_reviewer_comments" ADD CONSTRAINT "admin_reviewer_comments_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "admin_content_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_prompt_version_records" ADD CONSTRAINT "ai_prompt_version_records_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "ai_prompt_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;
