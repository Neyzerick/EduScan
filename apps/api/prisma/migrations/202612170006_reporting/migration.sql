-- CreateTable
CREATE TABLE "GroupAssignment" (
    "institutionId" UUID NOT NULL,
    "groupId" UUID NOT NULL,
    "competencyId" UUID NOT NULL,
    "assignedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GroupAssignment_pkey" PRIMARY KEY ("institutionId","groupId","competencyId")
);

-- CreateTable
CREATE TABLE "FamilyActivity" (
    "institutionId" UUID NOT NULL,
    "familyId" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "activity" TEXT NOT NULL,
    "completedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FamilyActivity_pkey" PRIMARY KEY ("institutionId","familyId","studentId","activity")
);

-- CreateIndex
CREATE INDEX "GroupAssignment_competencyId_idx" ON "GroupAssignment"("competencyId");

-- AddForeignKey
ALTER TABLE "GroupAssignment" ADD CONSTRAINT "GroupAssignment_institutionId_groupId_fkey" FOREIGN KEY ("institutionId", "groupId") REFERENCES "SchoolGroup"("institutionId", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupAssignment" ADD CONSTRAINT "GroupAssignment_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FamilyActivity" ADD CONSTRAINT "FamilyActivity_institutionId_familyId_studentId_fkey" FOREIGN KEY ("institutionId", "familyId", "studentId") REFERENCES "FamilyLink"("institutionId", "familyId", "studentId") ON DELETE CASCADE ON UPDATE CASCADE;
