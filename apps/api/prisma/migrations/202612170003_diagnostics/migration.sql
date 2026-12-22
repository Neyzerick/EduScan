-- CreateEnum
CREATE TYPE "DiagnosticState" AS ENUM ('ACTIVE', 'PAUSED', 'FINISHED');

-- CreateEnum
CREATE TYPE "Finding" AS ENUM ('INSUFFICIENT', 'COMPREHENSION', 'OPERATION', 'CALCULATION', 'CORRECT');

-- AlterTable
ALTER TABLE "QuestionVariant" ADD COLUMN     "rubric" JSONB;

-- CreateTable
CREATE TABLE "Diagnostic" (
    "id" UUID NOT NULL,
    "institutionId" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "competencyId" UUID NOT NULL,
    "state" "DiagnosticState" NOT NULL DEFAULT 'ACTIVE',
    "reason" TEXT NOT NULL,
    "rules" TEXT NOT NULL,
    "limitSeconds" INTEGER NOT NULL,
    "limitItems" INTEGER NOT NULL,
    "initialDifficulty" INTEGER NOT NULL,
    "deadline" TIMESTAMPTZ NOT NULL,
    "blockCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Diagnostic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiagnosticItem" (
    "diagnosticId" UUID NOT NULL,
    "number" INTEGER NOT NULL,
    "questionId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "position" SMALLINT NOT NULL,
    "selection" TEXT NOT NULL,
    "finding" "Finding",
    "reason" TEXT,

    CONSTRAINT "DiagnosticItem_pkey" PRIMARY KEY ("diagnosticId","number")
);

-- CreateTable
CREATE TABLE "DiagnosticAnswer" (
    "diagnosticId" UUID NOT NULL,
    "number" INTEGER NOT NULL,
    "step" TEXT NOT NULL,
    "requestId" UUID NOT NULL,
    "choice" INTEGER,
    "response" JSONB NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DiagnosticAnswer_pkey" PRIMARY KEY ("diagnosticId","number","step")
);

-- CreateIndex
CREATE INDEX "Diagnostic_institutionId_studentId_idx" ON "Diagnostic"("institutionId", "studentId");

-- CreateIndex
CREATE INDEX "Diagnostic_competencyId_idx" ON "Diagnostic"("competencyId");

-- CreateIndex
CREATE INDEX "DiagnosticItem_questionId_version_position_idx" ON "DiagnosticItem"("questionId", "version", "position");

-- CreateIndex
CREATE UNIQUE INDEX "DiagnosticAnswer_diagnosticId_requestId_key" ON "DiagnosticAnswer"("diagnosticId", "requestId");

-- AddForeignKey
ALTER TABLE "Diagnostic" ADD CONSTRAINT "Diagnostic_institutionId_studentId_fkey" FOREIGN KEY ("institutionId", "studentId") REFERENCES "Membership"("institutionId", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Diagnostic" ADD CONSTRAINT "Diagnostic_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiagnosticItem" ADD CONSTRAINT "DiagnosticItem_diagnosticId_fkey" FOREIGN KEY ("diagnosticId") REFERENCES "Diagnostic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiagnosticItem" ADD CONSTRAINT "DiagnosticItem_questionId_version_position_fkey" FOREIGN KEY ("questionId", "version", "position") REFERENCES "QuestionVariant"("questionId", "version", "position") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiagnosticAnswer" ADD CONSTRAINT "DiagnosticAnswer_diagnosticId_number_fkey" FOREIGN KEY ("diagnosticId", "number") REFERENCES "DiagnosticItem"("diagnosticId", "number") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Diagnostic" ADD CONSTRAINT "diagnostic_limits"
CHECK ("limitSeconds" > 0 AND "limitItems" > 0 AND "initialDifficulty" BETWEEN 1 AND 3 AND "blockCount" >= 0);
ALTER TABLE "DiagnosticAnswer" ADD CONSTRAINT "diagnostic_step"
CHECK (step IN ('interpretation','data','vocabulary','operation','calculation') AND (choice IS NULL OR choice BETWEEN 0 AND 5));
