import factsInventory from '../../../IELTS_OFFICIAL_FACTS_INVENTORY.json'
import { prisma } from '@/lib/prisma'
import { assertOfficialIeltsUrl } from '@/lib/security/url-allowlist'
import type { IeltsQuestionKind, IeltsSection, IeltsType, RightsStatus } from '@prisma/client'

type SourceRecord = {
  id: string
  url: string
  publisher: string
  category: string
  rightsStatus: RightsStatus
  approved: boolean
  factsUsed: string[]
}

type VariantRecord = {
  id: string
  code: Exclude<IeltsType, 'NONE'>
  name: string
  purpose: string
  deliveryModes: string[]
  skills: IeltsSection[]
  scoringType: 'band_1_9' | 'pass_fail'
  scoreRange: string
  officialUrl: string
  preparationUrl?: string
  sampleResourceUrl?: string
  active: boolean
  rightsStatus: RightsStatus
  lastVerifiedDate: string
}

const INVENTORY = factsInventory as unknown as {
  generatedAt: string
  verificationDate: string
  rightsPolicy: { status: RightsStatus; decision: string; sourceUrl: string }
  sources: SourceRecord[]
  variants: VariantRecord[]
  sections: Array<Record<string, unknown>>
  writingCriteriaNames: string[]
  speakingCriteriaNames: string[]
  questionTypes: {
    listening: string[]
    academicReading: string[]
    generalTrainingReading: string[]
  }
}

const QUESTION_TYPE_RECORDS: Array<{
  code: string
  skill: IeltsSection
  family: string
  label: string
  rendererKind: IeltsQuestionKind
  allowedVariants: string[]
  answerRuleKind: string
  sourceFactRefs: string[]
}> = [
  ['LISTENING_MC_SINGLE', 'LISTENING', 'multiple_choice', 'Multiple choice - one answer', 'MULTIPLE_CHOICE', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-listening-format'],
  ['LISTENING_MC_MULTIPLE', 'LISTENING', 'multiple_choice', 'Multiple choice - multiple answers', 'MULTIPLE_CHOICE_MULTIPLE', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'multiple', 'ielts-listening-format'],
  ['LISTENING_MATCHING', 'LISTENING', 'matching', 'Matching', 'MATCHING', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'matching', 'ielts-listening-format'],
  ['LISTENING_PLAN', 'LISTENING', 'labelling', 'Plan labelling', 'PLAN_LABELLING', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-listening-format'],
  ['LISTENING_MAP', 'LISTENING', 'labelling', 'Map labelling', 'MAP_LABELLING', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-listening-format'],
  ['LISTENING_DIAGRAM', 'LISTENING', 'labelling', 'Diagram labelling', 'DIAGRAM_LABELLING', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-listening-format'],
  ['LISTENING_FORM', 'LISTENING', 'completion', 'Form completion', 'FORM_COMPLETION', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-listening-format'],
  ['LISTENING_NOTE', 'LISTENING', 'completion', 'Note completion', 'NOTE_COMPLETION', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-listening-format'],
  ['LISTENING_TABLE', 'LISTENING', 'completion', 'Table completion', 'TABLE_COMPLETION', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-listening-format'],
  ['LISTENING_FLOWCHART', 'LISTENING', 'completion', 'Flow-chart completion', 'FLOWCHART_COMPLETION', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-listening-format'],
  ['LISTENING_SUMMARY', 'LISTENING', 'completion', 'Summary completion', 'SUMMARY_COMPLETION', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-listening-format'],
  ['LISTENING_SENTENCE', 'LISTENING', 'completion', 'Sentence completion', 'SENTENCE_COMPLETION', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-listening-format'],
  ['LISTENING_SHORT_ANSWER', 'LISTENING', 'short_answer', 'Short-answer questions', 'SHORT_ANSWER', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-listening-format'],
  ['READING_MC', 'READING', 'multiple_choice', 'Multiple choice', 'MULTIPLE_CHOICE', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-academic-test'],
  ['READING_TFNG', 'READING', 'identifying_information', 'True/False/Not Given', 'TRUE_FALSE_NOT_GIVEN', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'true_false_not_given', 'ielts-academic-test'],
  ['READING_YNNG', 'READING', 'writer_views', 'Yes/No/Not Given', 'YES_NO_NOT_GIVEN', 'ACADEMIC,UKVI_ACADEMIC', 'yes_no_not_given', 'ielts-academic-test'],
  ['READING_MATCH_INFO', 'READING', 'matching', 'Matching information', 'MATCHING_INFORMATION', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'matching', 'ielts-academic-test'],
  ['READING_HEADINGS', 'READING', 'matching', 'Matching headings', 'MATCHING_HEADINGS', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-academic-test'],
  ['READING_FEATURES', 'READING', 'matching', 'Matching features', 'MATCHING_FEATURES', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-academic-test'],
  ['READING_ENDINGS', 'READING', 'matching', 'Matching sentence endings', 'MATCHING_SENTENCE_ENDINGS', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-academic-test'],
  ['READING_SENTENCE', 'READING', 'completion', 'Sentence completion', 'SENTENCE_COMPLETION', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-academic-test'],
  ['READING_SUMMARY', 'READING', 'completion', 'Summary completion', 'SUMMARY_COMPLETION', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-academic-test'],
  ['READING_NOTE', 'READING', 'completion', 'Note completion', 'NOTE_COMPLETION', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-academic-test'],
  ['READING_TABLE', 'READING', 'completion', 'Table completion', 'TABLE_COMPLETION', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-academic-test'],
  ['READING_FLOWCHART', 'READING', 'completion', 'Flow-chart completion', 'FLOWCHART_COMPLETION', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-academic-test'],
  ['READING_DIAGRAM', 'READING', 'labelling', 'Diagram-label completion', 'DIAGRAM_LABELLING', 'ACADEMIC,UKVI_ACADEMIC', 'single', 'ielts-academic-test'],
  ['READING_SHORT_ANSWER', 'READING', 'short_answer', 'Short-answer questions', 'SHORT_ANSWER', 'ACADEMIC,GENERAL_TRAINING,UKVI_ACADEMIC,UKVI_GENERAL_TRAINING', 'single', 'ielts-academic-test'],
].map(([code, skill, family, label, rendererKind, variants, answerRuleKind, sourceRef]) => ({
  code,
  skill: skill as IeltsSection,
  family,
  label,
  rendererKind: rendererKind as IeltsQuestionKind,
  allowedVariants: variants.split(','),
  answerRuleKind,
  sourceFactRefs: [sourceRef],
}))

export function getPhase11Catalogue() {
  return {
    generatedAt: INVENTORY.generatedAt,
    verificationDate: INVENTORY.verificationDate,
    rightsPolicy: INVENTORY.rightsPolicy,
    variants: INVENTORY.variants,
    sources: INVENTORY.sources.map(source => ({
      id: source.id,
      url: source.url,
      publisher: source.publisher,
      category: source.category,
      rightsStatus: source.rightsStatus,
      approved: source.approved,
    })),
    questionTypes: QUESTION_TYPE_RECORDS,
    writingCriteriaNames: INVENTORY.writingCriteriaNames,
    speakingCriteriaNames: INVENTORY.speakingCriteriaNames,
    unofficialNotice: 'FluentPath is independent. IELTS practice results are unofficial estimates only.',
  }
}

export async function importPhase11OfficialCatalogue() {
  const verificationDate = new Date(INVENTORY.verificationDate)
  const created = {
    officialResources: 0,
    sourceVersions: 0,
    rightsRecords: 0,
    variants: 0,
    deliveryModes: 0,
    skillFormats: 0,
    questionTypes: 0,
    scoringRules: 0,
    publicResources: 0,
  }
  const resourceIdsBySource = new Map<string, string>()

  await prisma.$transaction(async (tx) => {
    for (const source of INVENTORY.sources) {
      const url = assertOfficialIeltsUrl(source.url)
      const resource = await tx.officialResource.upsert({
        where: { sourceId: source.id },
        update: {
          url,
          canonicalUrl: url,
          publisher: source.publisher,
          title: source.id.replaceAll('-', ' '),
          category: source.category,
          approved: source.approved,
          reason: 'Approved official IELTS source for factual metadata only.',
          rightsStatus: source.rightsStatus,
          verificationDate,
          factsUsed: source.factsUsed,
        },
        create: {
          sourceId: source.id,
          url,
          canonicalUrl: url,
          publisher: source.publisher,
          title: source.id.replaceAll('-', ' '),
          category: source.category,
          approved: source.approved,
          reason: 'Approved official IELTS source for factual metadata only.',
          rightsStatus: source.rightsStatus,
          verificationDate,
          factsUsed: source.factsUsed,
        },
      })
      resourceIdsBySource.set(source.id, resource.id)
      created.officialResources += 1

      await tx.sourceVersion.create({
        data: {
          resourceId: resource.id,
          structuredFacts: { factsUsed: source.factsUsed, verificationDate: INVENTORY.verificationDate },
          extractionTool: 'codex-official-source-verification',
          extractionNotes: 'Firecrawl unavailable; factual metadata verified from approved public official URLs.',
        },
      })
      created.sourceVersions += 1

      await tx.rightsRecord.create({
        data: {
          resourceId: resource.id,
          contentKind: 'official_source',
          contentId: source.id,
          rightsStatus: source.rightsStatus,
          permittedFields: ['variant metadata', 'timings', 'question counts', 'criterion names', 'public URLs'],
          blockedFields: ['official questions', 'passages', 'audio', 'visuals', 'model answers', 'descriptor text'],
          evidence: { sourceUrl: INVENTORY.rightsPolicy.sourceUrl, decision: INVENTORY.rightsPolicy.decision },
          reviewedBy: 'phase11-one-time-run',
        },
      })
      created.rightsRecords += 1
    }

    for (const variant of INVENTORY.variants) {
      const officialUrl = assertOfficialIeltsUrl(variant.officialUrl)
      const preparationUrl = variant.preparationUrl ? assertOfficialIeltsUrl(variant.preparationUrl) : undefined
      const sampleResourceUrl = variant.sampleResourceUrl ? assertOfficialIeltsUrl(variant.sampleResourceUrl) : undefined
      await tx.ieltsVariant.upsert({
        where: { code: variant.code },
        update: {
          name: variant.name,
          purpose: variant.purpose,
          scoringType: variant.scoringType,
          scoreRange: variant.scoreRange,
          officialUrl,
          preparationUrl,
          sampleResourceUrl,
          active: variant.active,
          lastVerifiedDate: new Date(variant.lastVerifiedDate),
          rightsStatus: variant.rightsStatus,
          sourceFactRefs: [variant.id],
        },
        create: {
          code: variant.code,
          name: variant.name,
          purpose: variant.purpose,
          scoringType: variant.scoringType,
          scoreRange: variant.scoreRange,
          officialUrl,
          preparationUrl,
          sampleResourceUrl,
          active: variant.active,
          lastVerifiedDate: new Date(variant.lastVerifiedDate),
          rightsStatus: variant.rightsStatus,
          sourceFactRefs: [variant.id],
        },
      })
      created.variants += 1

      for (const mode of variant.deliveryModes) {
        await tx.ieltsDeliveryMode.upsert({
          where: { variantCode_code: { variantCode: variant.code, code: mode } },
          update: { label: mode.replaceAll('_', ' '), sourceFactRefs: [variant.id], active: true },
          create: { variantCode: variant.code, code: mode, label: mode.replaceAll('_', ' '), sourceFactRefs: [variant.id] },
        })
        created.deliveryModes += 1
      }

      for (const skill of variant.skills) {
        await tx.ieltsSkillFormat.upsert({
          where: { variantCode_skill: { variantCode: variant.code, skill } },
          update: skillFormatData(variant, skill),
          create: { variantCode: variant.code, skill, ...skillFormatData(variant, skill) },
        })
        created.skillFormats += 1
      }

      for (const url of [officialUrl, preparationUrl, sampleResourceUrl].filter((value): value is string => Boolean(value))) {
        await tx.ieltsPublicResource.upsert({
          where: { variantCode_url: { variantCode: variant.code, url } },
          update: {
            title: publicResourceTitle(url),
            resourceType: url.includes('sample') ? 'sample_resource_link' : 'official_information',
            rightsStatus: 'REFERENCE_ONLY',
            sourceFactRefs: [variant.id],
            lastVerifiedDate: verificationDate,
            active: true,
          },
          create: {
            variantCode: variant.code,
            officialResourceId: resourceIdsBySource.get('ielts-preparation-resources'),
            title: publicResourceTitle(url),
            url,
            resourceType: url.includes('sample') ? 'sample_resource_link' : 'official_information',
            rightsStatus: 'REFERENCE_ONLY',
            sourceFactRefs: [variant.id],
            lastVerifiedDate: verificationDate,
          },
        })
        created.publicResources += 1
      }
    }
  }, { timeout: 30_000 })

  await prisma.$transaction(async (tx) => {
    for (const questionType of QUESTION_TYPE_RECORDS) {
      await tx.ieltsQuestionType.upsert({
        where: { code: questionType.code },
        update: questionType,
        create: questionType,
      })
      created.questionTypes += 1
    }

    const criteriaBySkill: Partial<Record<IeltsSection, string[]>> = {
      WRITING: INVENTORY.writingCriteriaNames,
      SPEAKING: INVENTORY.speakingCriteriaNames,
      LISTENING: [],
      READING: [],
    }
    for (const variant of INVENTORY.variants) {
      for (const skill of variant.skills) {
        await tx.ieltsScoringRule.upsert({
          where: { variantCode_skill_ruleVersion: { variantCode: variant.code, skill, ruleVersion: 1 } },
          update: {
            scoringType: variant.scoringType,
            criteriaNames: criteriaBySkill[skill] ?? [],
            conversionNotes: variant.scoringType === 'band_1_9' ? 'Unofficial practice estimate using versioned conversion tables.' : 'Life Skills practice remains Pass/Fail.',
            ruleJson: { unofficial: true, scoreRange: variant.scoreRange },
            sourceFactRefs: [variant.id, 'ielts-scoring-detail'],
            active: true,
          },
          create: {
            variantCode: variant.code,
            skill,
            scoringType: variant.scoringType,
            criteriaNames: criteriaBySkill[skill] ?? [],
            conversionNotes: variant.scoringType === 'band_1_9' ? 'Unofficial practice estimate using versioned conversion tables.' : 'Life Skills practice remains Pass/Fail.',
            ruleJson: { unofficial: true, scoreRange: variant.scoreRange },
            sourceFactRefs: [variant.id, 'ielts-scoring-detail'],
          },
        })
        created.scoringRules += 1
      }
    }
  }, { timeout: 30_000 })

  return created
}

function skillFormatData(variant: VariantRecord, skill: IeltsSection) {
  if (variant.scoringType === 'pass_fail') {
    return {
      title: `${variant.name} ${skill.toLowerCase()}`,
      durationMinutes: skill === 'LISTENING' ? 20 : undefined,
      durationMin: 16,
      durationMax: 22,
      partCount: undefined,
      taskCount: undefined,
      questionCount: undefined,
      sharedWith: [],
      formatJson: { lifeSkills: true, passFailPractice: true },
      sourceFactRefs: [variant.id, 'ielts-life-skills-format'],
    }
  }
  const formatBySkill: Record<IeltsSection, Record<string, unknown>> = {
    LISTENING: { title: 'Listening', durationMinutes: 30, partCount: 4, questionCount: 40, sharedWith: ['ACADEMIC', 'GENERAL_TRAINING'] },
    READING: { title: 'Reading', durationMinutes: 60, partCount: 3, questionCount: 40, sharedWith: [] },
    WRITING: { title: 'Writing', durationMinutes: 60, taskCount: 2, sharedWith: [] },
    SPEAKING: { title: 'Speaking', durationMin: 11, durationMax: 14, partCount: 3, sharedWith: ['ACADEMIC', 'GENERAL_TRAINING'] },
  }
  const data = formatBySkill[skill]
  return {
    title: String(data.title),
    durationMinutes: data.durationMinutes as number | undefined,
    durationMin: data.durationMin as number | undefined,
    durationMax: data.durationMax as number | undefined,
    partCount: data.partCount as number | undefined,
    taskCount: data.taskCount as number | undefined,
    questionCount: data.questionCount as number | undefined,
    sharedWith: data.sharedWith as string[],
    formatJson: { variantCode: variant.code, unofficialPractice: true },
    sourceFactRefs: [variant.id],
  }
}

function publicResourceTitle(url: string) {
  if (url.includes('sample')) return 'Official IELTS sample resources link'
  if (url.includes('preparation')) return 'Official IELTS preparation resources link'
  return 'Official IELTS information link'
}
