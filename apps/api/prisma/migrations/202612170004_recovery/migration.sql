-- CreateEnum
CREATE TYPE "RecoveryMode" AS ENUM ('PRACTICE', 'VERIFY', 'RECHECK');

-- CreateEnum
CREATE TYPE "RecoveryState" AS ENUM ('ACTIVE', 'PAUSED', 'PENDING', 'MASTERED');

-- CreateTable
CREATE TABLE "Recovery" (
    "diagnosticId" UUID NOT NULL,
    "state" "RecoveryState" NOT NULL DEFAULT 'ACTIVE',
    "reason" TEXT NOT NULL,
    "rules" TEXT NOT NULL,
    "threshold" INTEGER NOT NULL,
    "deadline" TIMESTAMPTZ NOT NULL,
    "blockCount" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Recovery_pkey" PRIMARY KEY ("diagnosticId")
);

-- CreateTable
CREATE TABLE "RecoveryNode" (
    "diagnosticId" UUID NOT NULL,
    "ordinal" INTEGER NOT NULL,
    "competencyId" UUID NOT NULL,
    "finding" "Finding" NOT NULL,
    "difficulty" INTEGER NOT NULL,
    "mode" "RecoveryMode" NOT NULL,
    "streak" INTEGER NOT NULL DEFAULT 0,
    "mastered" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "RecoveryNode_pkey" PRIMARY KEY ("diagnosticId","ordinal")
);

-- CreateTable
CREATE TABLE "RecoveryTask" (
    "id" UUID NOT NULL,
    "diagnosticId" UUID NOT NULL,
    "ordinal" INTEGER NOT NULL,
    "number" INTEGER NOT NULL,
    "mode" "RecoveryMode" NOT NULL,
    "questionId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "position" SMALLINT NOT NULL,
    "correct" BOOLEAN,
    "outcome" TEXT,
    "submittedAt" TIMESTAMPTZ,

    CONSTRAINT "RecoveryTask_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecoveryHint" (
    "taskId" UUID NOT NULL,
    "level" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecoveryHint_pkey" PRIMARY KEY ("taskId","level")
);

-- CreateIndex
CREATE INDEX "RecoveryNode_competencyId_idx" ON "RecoveryNode"("competencyId");

-- CreateIndex
CREATE UNIQUE INDEX "RecoveryNode_diagnosticId_competencyId_key" ON "RecoveryNode"("diagnosticId", "competencyId");

-- CreateIndex
CREATE INDEX "RecoveryTask_diagnosticId_ordinal_idx" ON "RecoveryTask"("diagnosticId", "ordinal");

-- CreateIndex
CREATE INDEX "RecoveryTask_questionId_version_position_idx" ON "RecoveryTask"("questionId", "version", "position");

-- CreateIndex
CREATE UNIQUE INDEX "RecoveryTask_diagnosticId_number_key" ON "RecoveryTask"("diagnosticId", "number");

-- AddForeignKey
ALTER TABLE "Recovery" ADD CONSTRAINT "Recovery_diagnosticId_fkey" FOREIGN KEY ("diagnosticId") REFERENCES "Diagnostic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecoveryNode" ADD CONSTRAINT "RecoveryNode_diagnosticId_fkey" FOREIGN KEY ("diagnosticId") REFERENCES "Recovery"("diagnosticId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecoveryNode" ADD CONSTRAINT "RecoveryNode_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecoveryTask" ADD CONSTRAINT "RecoveryTask_diagnosticId_ordinal_fkey" FOREIGN KEY ("diagnosticId", "ordinal") REFERENCES "RecoveryNode"("diagnosticId", "ordinal") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecoveryTask" ADD CONSTRAINT "RecoveryTask_questionId_version_position_fkey" FOREIGN KEY ("questionId", "version", "position") REFERENCES "QuestionVariant"("questionId", "version", "position") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecoveryHint" ADD CONSTRAINT "RecoveryHint_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "RecoveryTask"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Recovery" ADD CONSTRAINT recovery_limits CHECK (threshold >= 2 AND "blockCount" >= 0);
ALTER TABLE "RecoveryNode" ADD CONSTRAINT recovery_progress CHECK (streak >= 0 AND difficulty BETWEEN 1 AND 3);
ALTER TABLE "RecoveryHint" ADD CONSTRAINT progressive_hint CHECK (level BETWEEN 1 AND 3);
CREATE UNIQUE INDEX one_open_task ON "RecoveryTask" ("diagnosticId") WHERE "submittedAt" IS NULL;
