-- CreateTable
CREATE TABLE "QuestCompletion" (
    "institutionId" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "questId" TEXT NOT NULL,
    "completedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuestCompletion_pkey" PRIMARY KEY ("institutionId","studentId","questId")
);

-- AddForeignKey
ALTER TABLE "QuestCompletion" ADD CONSTRAINT "QuestCompletion_institutionId_studentId_fkey" FOREIGN KEY ("institutionId", "studentId") REFERENCES "Membership"("institutionId", "userId") ON DELETE CASCADE ON UPDATE CASCADE;
