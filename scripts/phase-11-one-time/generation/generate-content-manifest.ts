import { writeFileSync } from 'fs'
import { resolve } from 'path'
import { generatePhase11ContentBank, validateGeneratedContentBank } from '../../../src/lib/ielts/phase11-content-bank'

const bank = generatePhase11ContentBank(new Date().toISOString())
const validation = validateGeneratedContentBank(bank)

if (!validation.ok) {
  console.error(JSON.stringify(validation, null, 2))
  process.exit(1)
}

const manifest = {
  generatedAt: bank.generatedAt,
  generator: bank.generator,
  counts: bank.counts,
  tests: bank.tests.map(test => ({
    slug: test.slug,
    title: test.title,
    testType: test.testType,
    mode: test.mode,
    version: test.version,
    sectionCount: test.sections.length,
    questionCount: test.sections.reduce((sum, section) => sum + section.tasks.reduce((taskSum, task) => taskSum + task.questions.length, 0), 0),
    status: 'approved_for_import',
    provenance: bank.generator.batch,
  })),
  writingPrompts: bank.writingPrompts.map(prompt => ({
    slug: prompt.slug,
    testType: prompt.testType,
    taskNumber: prompt.taskNumber,
    taskFamily: prompt.taskFamily,
    status: 'approved_for_import',
    provenance: bank.generator.batch,
  })),
  speakingSets: bank.speakingSets.map(set => ({ slug: set.slug, level: set.level, status: 'approved_for_import', provenance: bank.generator.batch })),
  lifeSkillsSets: bank.lifeSkillsSets.map(set => ({ slug: set.slug, level: set.level, status: 'approved_for_import', provenance: bank.generator.batch })),
  drills: bank.drills.map(drill => ({ slug: drill.slug, skill: drill.skill, questionTypeCode: drill.questionTypeCode, questionCount: drill.questions.length, status: 'approved_for_import' })),
  assets: bank.assets.map(asset => ({ id: asset.id, kind: asset.kind, taskRef: asset.taskRef, status: 'approved_for_import', provenance: asset.provenance })),
  validation,
  review: bank.review,
}

writeFileSync(resolve(process.cwd(), 'IELTS_CONTENT_MANIFEST.json'), `${JSON.stringify(manifest, null, 2)}\n`)
console.log(JSON.stringify({ status: 'ok', counts: bank.counts, objectiveQuestionCount: validation.objectiveQuestionCount }, null, 2))
