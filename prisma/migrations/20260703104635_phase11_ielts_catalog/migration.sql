-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "IeltsQuestionKind" ADD VALUE 'MULTIPLE_CHOICE_MULTIPLE';
ALTER TYPE "IeltsQuestionKind" ADD VALUE 'MATCHING_INFORMATION';
ALTER TYPE "IeltsQuestionKind" ADD VALUE 'PLAN_LABELLING';
ALTER TYPE "IeltsQuestionKind" ADD VALUE 'MAP_LABELLING';
ALTER TYPE "IeltsQuestionKind" ADD VALUE 'DIAGRAM_LABELLING';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "IeltsType" ADD VALUE 'UKVI_ACADEMIC';
ALTER TYPE "IeltsType" ADD VALUE 'UKVI_GENERAL_TRAINING';
ALTER TYPE "IeltsType" ADD VALUE 'LIFE_SKILLS_A1';
ALTER TYPE "IeltsType" ADD VALUE 'LIFE_SKILLS_A2';
ALTER TYPE "IeltsType" ADD VALUE 'LIFE_SKILLS_B1';

-- CreateTable
CREATE TABLE "official_resources" (
    "id" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "canonicalUrl" TEXT NOT NULL,
    "publisher" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "approved" BOOLEAN NOT NULL DEFAULT true,
    "reason" TEXT NOT NULL,
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'REFERENCE_ONLY',
    "verificationDate" TIMESTAMP(3) NOT NULL,
    "factsUsed" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "official_resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "source_versions" (
    "id" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "versionHash" TEXT,
    "retrievedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "structuredFacts" JSONB NOT NULL,
    "extractionTool" TEXT NOT NULL,
    "extractionNotes" TEXT,

    CONSTRAINT "source_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rights_records" (
    "id" TEXT NOT NULL,
    "resourceId" TEXT,
    "contentKind" TEXT NOT NULL,
    "contentId" TEXT,
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'REFERENCE_ONLY',
    "permittedFields" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "blockedFields" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "evidence" JSONB NOT NULL DEFAULT '{}',
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rights_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_provenance" (
    "id" TEXT NOT NULL,
    "contentKind" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "contentVersion" INTEGER NOT NULL DEFAULT 1,
    "sourceFactRefs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'REFERENCE_ONLY',
    "generationProvider" TEXT NOT NULL,
    "generationModel" TEXT NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "generationBatch" TEXT NOT NULL,
    "reviewerStatus" TEXT NOT NULL DEFAULT 'pending_review',
    "similarityResult" JSONB NOT NULL DEFAULT '{}',
    "publicationVersion" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "content_provenance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_variants" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "scoringType" TEXT NOT NULL,
    "scoreRange" TEXT NOT NULL,
    "officialUrl" TEXT NOT NULL,
    "preparationUrl" TEXT,
    "sampleResourceUrl" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "totalTimingMinutes" INTEGER,
    "lastVerifiedDate" TIMESTAMP(3) NOT NULL,
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'REFERENCE_ONLY',
    "sourceFactRefs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ielts_variants_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "ielts_delivery_modes" (
    "id" TEXT NOT NULL,
    "variantCode" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "officialNotes" TEXT,
    "sourceFactRefs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ielts_delivery_modes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_skill_formats" (
    "id" TEXT NOT NULL,
    "variantCode" TEXT NOT NULL,
    "skill" "IeltsSection" NOT NULL,
    "title" TEXT NOT NULL,
    "durationMinutes" INTEGER,
    "durationMin" INTEGER,
    "durationMax" INTEGER,
    "partCount" INTEGER,
    "taskCount" INTEGER,
    "questionCount" INTEGER,
    "sharedWith" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "formatJson" JSONB NOT NULL DEFAULT '{}',
    "sourceFactRefs" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "ielts_skill_formats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_question_types" (
    "code" TEXT NOT NULL,
    "skill" "IeltsSection" NOT NULL,
    "family" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "rendererKind" "IeltsQuestionKind" NOT NULL,
    "allowedVariants" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "answerRuleKind" TEXT NOT NULL,
    "sourceFactRefs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ielts_question_types_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "ielts_scoring_rules" (
    "id" TEXT NOT NULL,
    "variantCode" TEXT NOT NULL,
    "skill" "IeltsSection",
    "scoringType" TEXT NOT NULL,
    "ruleVersion" INTEGER NOT NULL DEFAULT 1,
    "criteriaNames" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "conversionNotes" TEXT,
    "ruleJson" JSONB NOT NULL DEFAULT '{}',
    "sourceFactRefs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ielts_scoring_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_public_resources" (
    "id" TEXT NOT NULL,
    "variantCode" TEXT,
    "officialResourceId" TEXT,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'REFERENCE_ONLY',
    "sourceFactRefs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "lastVerifiedDate" TIMESTAMP(3) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ielts_public_resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_audio_assets" (
    "id" TEXT NOT NULL,
    "taskId" TEXT,
    "title" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "durationMs" INTEGER,
    "checksum" TEXT,
    "accentTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "speakerCount" INTEGER NOT NULL DEFAULT 1,
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'LICENSED',
    "provenanceId" TEXT,
    "sourceMetadata" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ielts_audio_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_transcripts" (
    "id" TEXT NOT NULL,
    "taskId" TEXT,
    "audioAssetId" TEXT,
    "transcriptText" TEXT NOT NULL,
    "segments" JSONB NOT NULL DEFAULT '[]',
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'LICENSED',
    "provenanceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ielts_transcripts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_visual_assets" (
    "id" TEXT NOT NULL,
    "taskId" TEXT,
    "assetKind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "structuredData" JSONB NOT NULL,
    "altText" TEXT NOT NULL,
    "longDescription" TEXT NOT NULL,
    "storageKey" TEXT,
    "rightsStatus" "RightsStatus" NOT NULL DEFAULT 'LICENSED',
    "provenanceId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ielts_visual_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ielts_skill_estimates" (
    "id" TEXT NOT NULL,
    "resultId" TEXT NOT NULL,
    "skill" "IeltsSection" NOT NULL,
    "status" TEXT NOT NULL,
    "rawScore" DOUBLE PRECISION,
    "maxRawScore" DOUBLE PRECISION,
    "bandEstimate" DOUBLE PRECISION,
    "passFailEstimate" TEXT,
    "confidence" TEXT NOT NULL,
    "questionTypeBreakdown" JSONB NOT NULL DEFAULT '[]',
    "evidence" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ielts_skill_estimates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_user_controls" (
    "userId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "usageLimit" INTEGER NOT NULL DEFAULT 50,
    "roleVersion" INTEGER NOT NULL DEFAULT 1,
    "updatedBy" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_user_controls_pkey" PRIMARY KEY ("userId")
);

-- CreateIndex
CREATE UNIQUE INDEX "official_resources_sourceId_key" ON "official_resources"("sourceId");

-- CreateIndex
CREATE UNIQUE INDEX "official_resources_url_key" ON "official_resources"("url");

-- CreateIndex
CREATE INDEX "official_resources_publisher_category_idx" ON "official_resources"("publisher", "category");

-- CreateIndex
CREATE INDEX "source_versions_resourceId_retrievedAt_idx" ON "source_versions"("resourceId", "retrievedAt");

-- CreateIndex
CREATE INDEX "rights_records_contentKind_contentId_idx" ON "rights_records"("contentKind", "contentId");

-- CreateIndex
CREATE INDEX "rights_records_rightsStatus_idx" ON "rights_records"("rightsStatus");

-- CreateIndex
CREATE INDEX "content_provenance_generationBatch_idx" ON "content_provenance"("generationBatch");

-- CreateIndex
CREATE INDEX "content_provenance_reviewerStatus_idx" ON "content_provenance"("reviewerStatus");

-- CreateIndex
CREATE UNIQUE INDEX "content_provenance_contentKind_contentId_contentVersion_key" ON "content_provenance"("contentKind", "contentId", "contentVersion");

-- CreateIndex
CREATE UNIQUE INDEX "ielts_delivery_modes_variantCode_code_key" ON "ielts_delivery_modes"("variantCode", "code");

-- CreateIndex
CREATE UNIQUE INDEX "ielts_skill_formats_variantCode_skill_key" ON "ielts_skill_formats"("variantCode", "skill");

-- CreateIndex
CREATE INDEX "ielts_question_types_skill_family_idx" ON "ielts_question_types"("skill", "family");

-- CreateIndex
CREATE UNIQUE INDEX "ielts_scoring_rules_variantCode_skill_ruleVersion_key" ON "ielts_scoring_rules"("variantCode", "skill", "ruleVersion");

-- CreateIndex
CREATE INDEX "ielts_public_resources_resourceType_idx" ON "ielts_public_resources"("resourceType");

-- CreateIndex
CREATE UNIQUE INDEX "ielts_public_resources_variantCode_url_key" ON "ielts_public_resources"("variantCode", "url");

-- CreateIndex
CREATE UNIQUE INDEX "ielts_audio_assets_storageKey_key" ON "ielts_audio_assets"("storageKey");

-- CreateIndex
CREATE INDEX "ielts_audio_assets_taskId_idx" ON "ielts_audio_assets"("taskId");

-- CreateIndex
CREATE INDEX "ielts_transcripts_taskId_idx" ON "ielts_transcripts"("taskId");

-- CreateIndex
CREATE INDEX "ielts_transcripts_audioAssetId_idx" ON "ielts_transcripts"("audioAssetId");

-- CreateIndex
CREATE INDEX "ielts_visual_assets_taskId_idx" ON "ielts_visual_assets"("taskId");

-- CreateIndex
CREATE UNIQUE INDEX "ielts_skill_estimates_resultId_skill_key" ON "ielts_skill_estimates"("resultId", "skill");

-- AddForeignKey
ALTER TABLE "source_versions" ADD CONSTRAINT "source_versions_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "official_resources"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rights_records" ADD CONSTRAINT "rights_records_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "official_resources"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_delivery_modes" ADD CONSTRAINT "ielts_delivery_modes_variantCode_fkey" FOREIGN KEY ("variantCode") REFERENCES "ielts_variants"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_skill_formats" ADD CONSTRAINT "ielts_skill_formats_variantCode_fkey" FOREIGN KEY ("variantCode") REFERENCES "ielts_variants"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_scoring_rules" ADD CONSTRAINT "ielts_scoring_rules_variantCode_fkey" FOREIGN KEY ("variantCode") REFERENCES "ielts_variants"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_public_resources" ADD CONSTRAINT "ielts_public_resources_variantCode_fkey" FOREIGN KEY ("variantCode") REFERENCES "ielts_variants"("code") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_public_resources" ADD CONSTRAINT "ielts_public_resources_officialResourceId_fkey" FOREIGN KEY ("officialResourceId") REFERENCES "official_resources"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_audio_assets" ADD CONSTRAINT "ielts_audio_assets_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "ielts_tasks"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_transcripts" ADD CONSTRAINT "ielts_transcripts_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "ielts_tasks"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_transcripts" ADD CONSTRAINT "ielts_transcripts_audioAssetId_fkey" FOREIGN KEY ("audioAssetId") REFERENCES "ielts_audio_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_visual_assets" ADD CONSTRAINT "ielts_visual_assets_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "ielts_tasks"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ielts_skill_estimates" ADD CONSTRAINT "ielts_skill_estimates_resultId_fkey" FOREIGN KEY ("resultId") REFERENCES "ielts_results"("id") ON DELETE CASCADE ON UPDATE CASCADE;
