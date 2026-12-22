-- CreateTable
CREATE TABLE "Competency" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "grade" SMALLINT NOT NULL,
    "title" TEXT NOT NULL,
    "objective" TEXT NOT NULL,

    CONSTRAINT "Competency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Prerequisite" (
    "priorId" UUID NOT NULL,
    "dependentId" UUID NOT NULL,

    CONSTRAINT "Prerequisite_pkey" PRIMARY KEY ("priorId","dependentId")
);

-- CreateTable
CREATE TABLE "Question" (
    "id" UUID NOT NULL,
    "competencyId" UUID NOT NULL,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestionVersion" (
    "questionId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "objective" TEXT NOT NULL,
    "difficulty" SMALLINT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuestionVersion_pkey" PRIMARY KEY ("questionId","version")
);

-- CreateTable
CREATE TABLE "QuestionVariant" (
    "questionId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "position" SMALLINT NOT NULL,
    "prompt" TEXT NOT NULL,
    "steps" TEXT[],
    "solution" TEXT NOT NULL,
    "hints" TEXT[],

    CONSTRAINT "QuestionVariant_pkey" PRIMARY KEY ("questionId","version","position")
);

-- CreateIndex
CREATE UNIQUE INDEX "Competency_code_key" ON "Competency"("code");

-- CreateIndex
CREATE INDEX "Competency_grade_code_idx" ON "Competency"("grade", "code");

-- CreateIndex
CREATE INDEX "Prerequisite_dependentId_idx" ON "Prerequisite"("dependentId");

-- CreateIndex
CREATE INDEX "Question_competencyId_idx" ON "Question"("competencyId");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionVariant_questionId_version_prompt_key" ON "QuestionVariant"("questionId", "version", "prompt");

-- AddForeignKey
ALTER TABLE "Prerequisite" ADD CONSTRAINT "Prerequisite_priorId_fkey" FOREIGN KEY ("priorId") REFERENCES "Competency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Prerequisite" ADD CONSTRAINT "Prerequisite_dependentId_fkey" FOREIGN KEY ("dependentId") REFERENCES "Competency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionVersion" ADD CONSTRAINT "QuestionVersion_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionVariant" ADD CONSTRAINT "QuestionVariant_questionId_version_fkey" FOREIGN KEY ("questionId", "version") REFERENCES "QuestionVersion"("questionId", "version") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Competency" ADD CONSTRAINT valid_grade CHECK (grade IN (5,6));
ALTER TABLE "QuestionVersion" ADD CONSTRAINT valid_revision CHECK (version > 0 AND difficulty BETWEEN 1 AND 3);
ALTER TABLE "QuestionVariant"
  ALTER COLUMN steps SET NOT NULL, ALTER COLUMN hints SET NOT NULL,
  ADD CONSTRAINT valid_variant CHECK (position >= 0 AND cardinality(steps) > 0 AND cardinality(hints) > 0);
ALTER TABLE "Prerequisite" ADD CONSTRAINT distinct_nodes CHECK ("priorId" <> "dependentId");

-- Serialize graph writes so opposite edges cannot both commit under READ COMMITTED.
CREATE FUNCTION check_prerequisite() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(2603, 1);
  IF EXISTS (
    WITH RECURSIVE reachable(id) AS (
      SELECT NEW."dependentId"
      UNION
      SELECT p."dependentId" FROM "Prerequisite" p JOIN reachable r ON p."priorId" = r.id
    )
    SELECT 1 FROM reachable WHERE id = NEW."priorId"
  ) THEN
    RAISE EXCEPTION 'prerequisite_cycle' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER check_prerequisite AFTER INSERT OR UPDATE ON "Prerequisite"
FOR EACH ROW EXECUTE FUNCTION check_prerequisite();
