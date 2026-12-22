BEGIN;
SET LOCAL lock_timeout = '8s';

ALTER TYPE "Role" RENAME TO rol;
ALTER TYPE rol RENAME VALUE 'STUDENT' TO 'ESTUDIANTE';
ALTER TYPE rol RENAME VALUE 'TEACHER' TO 'DOCENTE';
ALTER TYPE rol RENAME VALUE 'FAMILY' TO 'FAMILIAR';
ALTER TYPE rol RENAME VALUE 'ADMIN' TO 'ADMINISTRADOR';

ALTER TABLE "User" RENAME TO usuarios;
ALTER TABLE usuarios RENAME COLUMN "username" TO nombre_usuario;
ALTER TABLE usuarios RENAME COLUMN "passwordHash" TO hash_contrasena;
ALTER TABLE usuarios RENAME COLUMN "platformAdmin" TO administrador_general;

ALTER TABLE "Session" RENAME TO sesiones;
ALTER TABLE sesiones RENAME COLUMN "digest" TO resumen;
ALTER TABLE sesiones RENAME COLUMN "expiresAt" TO expira_en;
ALTER TABLE sesiones RENAME COLUMN "userId" TO usuario_id;

ALTER TABLE "Institution" RENAME TO instituciones;
ALTER TABLE instituciones RENAME COLUMN "name" TO nombre;

ALTER TABLE "Membership" RENAME TO membresias;
ALTER TABLE membresias RENAME COLUMN "institutionId" TO institucion_id;
ALTER TABLE membresias RENAME COLUMN "userId" TO usuario_id;
ALTER TABLE membresias RENAME COLUMN "role" TO rol;

ALTER TABLE "SchoolGroup" RENAME TO grupos_escolares;
ALTER TABLE grupos_escolares RENAME COLUMN "institutionId" TO institucion_id;
ALTER TABLE grupos_escolares RENAME COLUMN "name" TO nombre;

ALTER TABLE "GroupMember" RENAME TO miembros_grupo;
ALTER TABLE miembros_grupo RENAME COLUMN "institutionId" TO institucion_id;
ALTER TABLE miembros_grupo RENAME COLUMN "groupId" TO grupo_id;
ALTER TABLE miembros_grupo RENAME COLUMN "userId" TO usuario_id;

ALTER TABLE "FamilyLink" RENAME TO vinculos_familiares;
ALTER TABLE vinculos_familiares RENAME COLUMN "institutionId" TO institucion_id;
ALTER TABLE vinculos_familiares RENAME COLUMN "familyId" TO familiar_id;
ALTER TABLE vinculos_familiares RENAME COLUMN "studentId" TO estudiante_id;

ALTER TABLE "Competency" RENAME TO competencias;
ALTER TABLE competencias RENAME COLUMN "code" TO codigo;
ALTER TABLE competencias RENAME COLUMN "grade" TO grado;
ALTER TABLE competencias RENAME COLUMN "title" TO titulo;
ALTER TABLE competencias RENAME COLUMN "objective" TO objetivo;

ALTER TABLE "Prerequisite" RENAME TO prerrequisitos;
ALTER TABLE prerrequisitos RENAME COLUMN "priorId" TO previa_id;
ALTER TABLE prerrequisitos RENAME COLUMN "dependentId" TO dependiente_id;

ALTER TABLE "Question" RENAME TO preguntas;
ALTER TABLE preguntas RENAME COLUMN "competencyId" TO competencia_id;

ALTER TABLE "QuestionVersion" RENAME TO versiones_pregunta;
ALTER TABLE versiones_pregunta RENAME COLUMN "questionId" TO pregunta_id;
ALTER TABLE versiones_pregunta RENAME COLUMN "objective" TO objetivo;
ALTER TABLE versiones_pregunta RENAME COLUMN "difficulty" TO dificultad;
ALTER TABLE versiones_pregunta RENAME COLUMN "createdAt" TO creado_en;

ALTER TABLE "QuestionVariant" RENAME TO variantes_pregunta;
ALTER TABLE variantes_pregunta RENAME COLUMN "rubric" TO rubrica;
ALTER TABLE variantes_pregunta RENAME COLUMN "questionId" TO pregunta_id;
ALTER TABLE variantes_pregunta RENAME COLUMN "position" TO posicion;
ALTER TABLE variantes_pregunta RENAME COLUMN "prompt" TO enunciado;
ALTER TABLE variantes_pregunta RENAME COLUMN "steps" TO pasos;
ALTER TABLE variantes_pregunta RENAME COLUMN "solution" TO solucion;
ALTER TABLE variantes_pregunta RENAME COLUMN "hints" TO pistas;

ALTER TYPE "DiagnosticState" RENAME TO estado_diagnostico;
ALTER TYPE estado_diagnostico RENAME VALUE 'ACTIVE' TO 'ACTIVO';
ALTER TYPE estado_diagnostico RENAME VALUE 'PAUSED' TO 'PAUSADO';
ALTER TYPE estado_diagnostico RENAME VALUE 'FINISHED' TO 'FINALIZADO';

ALTER TYPE "Finding" RENAME TO hallazgo;
ALTER TYPE hallazgo RENAME VALUE 'INSUFFICIENT' TO 'INSUFICIENTE';
ALTER TYPE hallazgo RENAME VALUE 'COMPREHENSION' TO 'COMPRENSION';
ALTER TYPE hallazgo RENAME VALUE 'OPERATION' TO 'OPERACION';
ALTER TYPE hallazgo RENAME VALUE 'CALCULATION' TO 'CALCULO';
ALTER TYPE hallazgo RENAME VALUE 'CORRECT' TO 'CORRECTO';

ALTER TABLE "Diagnostic" RENAME TO diagnosticos;
ALTER TABLE diagnosticos RENAME COLUMN "institutionId" TO institucion_id;
ALTER TABLE diagnosticos RENAME COLUMN "studentId" TO estudiante_id;
ALTER TABLE diagnosticos RENAME COLUMN "competencyId" TO competencia_id;
ALTER TABLE diagnosticos RENAME COLUMN "state" TO estado;
ALTER TABLE diagnosticos RENAME COLUMN "reason" TO motivo;
ALTER TABLE diagnosticos RENAME COLUMN "rules" TO reglas;
ALTER TABLE diagnosticos RENAME COLUMN "limitSeconds" TO limite_segundos;
ALTER TABLE diagnosticos RENAME COLUMN "limitItems" TO limite_ejercicios;
ALTER TABLE diagnosticos RENAME COLUMN "initialDifficulty" TO dificultad_inicial;
ALTER TABLE diagnosticos RENAME COLUMN "deadline" TO fecha_limite;
ALTER TABLE diagnosticos RENAME COLUMN "blockCount" TO total_bloque;
ALTER TABLE diagnosticos RENAME COLUMN "createdAt" TO creado_en;

ALTER TABLE "DiagnosticItem" RENAME TO ejercicios_diagnostico;
ALTER TABLE ejercicios_diagnostico RENAME COLUMN "diagnosticId" TO diagnostico_id;
ALTER TABLE ejercicios_diagnostico RENAME COLUMN "number" TO numero;
ALTER TABLE ejercicios_diagnostico RENAME COLUMN "questionId" TO pregunta_id;
ALTER TABLE ejercicios_diagnostico RENAME COLUMN "position" TO posicion;
ALTER TABLE ejercicios_diagnostico RENAME COLUMN "selection" TO seleccion;
ALTER TABLE ejercicios_diagnostico RENAME COLUMN "finding" TO hallazgo;
ALTER TABLE ejercicios_diagnostico RENAME COLUMN "reason" TO motivo;

ALTER TABLE "DiagnosticAnswer" RENAME TO respuestas_diagnostico;
ALTER TABLE respuestas_diagnostico RENAME COLUMN "diagnosticId" TO diagnostico_id;
ALTER TABLE respuestas_diagnostico RENAME COLUMN "number" TO numero;
ALTER TABLE respuestas_diagnostico RENAME COLUMN "step" TO paso;
ALTER TABLE respuestas_diagnostico RENAME COLUMN "requestId" TO solicitud_id;
ALTER TABLE respuestas_diagnostico RENAME COLUMN "choice" TO opcion;
ALTER TABLE respuestas_diagnostico RENAME COLUMN "response" TO respuesta;
ALTER TABLE respuestas_diagnostico RENAME COLUMN "createdAt" TO creado_en;

ALTER TYPE "RecoveryMode" RENAME TO modo_recuperacion;
ALTER TYPE modo_recuperacion RENAME VALUE 'PRACTICE' TO 'PRACTICA';
ALTER TYPE modo_recuperacion RENAME VALUE 'VERIFY' TO 'VERIFICACION';
ALTER TYPE modo_recuperacion RENAME VALUE 'RECHECK' TO 'REEVALUACION';

ALTER TYPE "RecoveryState" RENAME TO estado_recuperacion;
ALTER TYPE estado_recuperacion RENAME VALUE 'ACTIVE' TO 'ACTIVO';
ALTER TYPE estado_recuperacion RENAME VALUE 'PAUSED' TO 'PAUSADO';
ALTER TYPE estado_recuperacion RENAME VALUE 'PENDING' TO 'PENDIENTE';
ALTER TYPE estado_recuperacion RENAME VALUE 'MASTERED' TO 'DOMINADO';

ALTER TABLE "Recovery" RENAME TO recuperaciones;
ALTER TABLE recuperaciones RENAME COLUMN "diagnosticId" TO diagnostico_id;
ALTER TABLE recuperaciones RENAME COLUMN "state" TO estado;
ALTER TABLE recuperaciones RENAME COLUMN "reason" TO motivo;
ALTER TABLE recuperaciones RENAME COLUMN "rules" TO reglas;
ALTER TABLE recuperaciones RENAME COLUMN "threshold" TO umbral;
ALTER TABLE recuperaciones RENAME COLUMN "deadline" TO fecha_limite;
ALTER TABLE recuperaciones RENAME COLUMN "blockCount" TO total_bloque;

ALTER TABLE "RecoveryNode" RENAME TO nodos_recuperacion;
ALTER TABLE nodos_recuperacion RENAME COLUMN "diagnosticId" TO diagnostico_id;
ALTER TABLE nodos_recuperacion RENAME COLUMN "competencyId" TO competencia_id;
ALTER TABLE nodos_recuperacion RENAME COLUMN "finding" TO hallazgo;
ALTER TABLE nodos_recuperacion RENAME COLUMN "difficulty" TO dificultad;
ALTER TABLE nodos_recuperacion RENAME COLUMN "mode" TO modo;
ALTER TABLE nodos_recuperacion RENAME COLUMN "streak" TO racha;
ALTER TABLE nodos_recuperacion RENAME COLUMN "mastered" TO dominado;

ALTER TABLE "RecoveryTask" RENAME TO tareas_recuperacion;
ALTER TABLE tareas_recuperacion RENAME COLUMN "diagnosticId" TO diagnostico_id;
ALTER TABLE tareas_recuperacion RENAME COLUMN "number" TO numero;
ALTER TABLE tareas_recuperacion RENAME COLUMN "mode" TO modo;
ALTER TABLE tareas_recuperacion RENAME COLUMN "questionId" TO pregunta_id;
ALTER TABLE tareas_recuperacion RENAME COLUMN "position" TO posicion;
ALTER TABLE tareas_recuperacion RENAME COLUMN "correct" TO correcto;
ALTER TABLE tareas_recuperacion RENAME COLUMN "outcome" TO resultado;
ALTER TABLE tareas_recuperacion RENAME COLUMN "submittedAt" TO enviado_en;

ALTER TABLE "RecoveryHint" RENAME TO pistas_recuperacion;
ALTER TABLE pistas_recuperacion RENAME COLUMN "taskId" TO tarea_id;
ALTER TABLE pistas_recuperacion RENAME COLUMN "level" TO nivel;
ALTER TABLE pistas_recuperacion RENAME COLUMN "text" TO texto;
ALTER TABLE pistas_recuperacion RENAME COLUMN "createdAt" TO creado_en;

ALTER TABLE "QuestCompletion" RENAME TO misiones_completadas;
ALTER TABLE misiones_completadas RENAME COLUMN "institutionId" TO institucion_id;
ALTER TABLE misiones_completadas RENAME COLUMN "studentId" TO estudiante_id;
ALTER TABLE misiones_completadas RENAME COLUMN "questId" TO mision_id;
ALTER TABLE misiones_completadas RENAME COLUMN "completedAt" TO completado_en;

ALTER TABLE "GroupAssignment" RENAME TO asignaciones_grupo;
ALTER TABLE asignaciones_grupo RENAME COLUMN "institutionId" TO institucion_id;
ALTER TABLE asignaciones_grupo RENAME COLUMN "groupId" TO grupo_id;
ALTER TABLE asignaciones_grupo RENAME COLUMN "competencyId" TO competencia_id;
ALTER TABLE asignaciones_grupo RENAME COLUMN "assignedAt" TO asignado_en;

ALTER TABLE "FamilyActivity" RENAME TO actividades_familiares;
ALTER TABLE actividades_familiares RENAME COLUMN "institutionId" TO institucion_id;
ALTER TABLE actividades_familiares RENAME COLUMN "familyId" TO familiar_id;
ALTER TABLE actividades_familiares RENAME COLUMN "studentId" TO estudiante_id;
ALTER TABLE actividades_familiares RENAME COLUMN "activity" TO actividad;
ALTER TABLE actividades_familiares RENAME COLUMN "completedAt" TO completado_en;

ALTER INDEX "Competency_code_key" RENAME TO competencias_codigo_key;
ALTER INDEX "Competency_grade_code_idx" RENAME TO competencias_grado_codigo_idx;
ALTER TABLE competencias RENAME CONSTRAINT "Competency_pkey" TO competencias_pkey;
ALTER TABLE diagnosticos RENAME CONSTRAINT "Diagnostic_competencyId_fkey" TO diagnosticos_competencia_id_fkey;
ALTER INDEX "Diagnostic_competencyId_idx" RENAME TO diagnosticos_competencia_id_idx;
ALTER TABLE diagnosticos RENAME CONSTRAINT "Diagnostic_institutionId_studentId_fkey" TO diagnosticos_institucion_id_estudiante_id_fkey;
ALTER INDEX "Diagnostic_institutionId_studentId_idx" RENAME TO diagnosticos_institucion_id_estudiante_id_idx;
ALTER TABLE diagnosticos RENAME CONSTRAINT "diagnostic_limits" TO limites_diagnostico;
ALTER TABLE diagnosticos RENAME CONSTRAINT "Diagnostic_pkey" TO diagnosticos_pkey;
ALTER TABLE respuestas_diagnostico RENAME CONSTRAINT "diagnostic_step" TO paso_diagnostico;
ALTER TABLE respuestas_diagnostico RENAME CONSTRAINT "DiagnosticAnswer_diagnosticId_number_fkey" TO respuestas_diagnostico_diagnostico_id_numero_fkey;
ALTER INDEX "DiagnosticAnswer_diagnosticId_requestId_key" RENAME TO respuestas_diagnostico_diagnostico_id_solicitud_id_key;
ALTER TABLE respuestas_diagnostico RENAME CONSTRAINT "DiagnosticAnswer_pkey" TO respuestas_diagnostico_pkey;
ALTER TABLE ejercicios_diagnostico RENAME CONSTRAINT "DiagnosticItem_diagnosticId_fkey" TO ejercicios_diagnostico_diagnostico_id_fkey;
ALTER TABLE ejercicios_diagnostico RENAME CONSTRAINT "DiagnosticItem_pkey" TO ejercicios_diagnostico_pkey;
ALTER TABLE ejercicios_diagnostico RENAME CONSTRAINT "DiagnosticItem_questionId_version_position_fkey" TO ejercicios_diagnostico_pregunta_id_version_posicion_fkey;
ALTER INDEX "DiagnosticItem_questionId_version_position_idx" RENAME TO ejercicios_diagnostico_pregunta_id_version_posicion_idx;
ALTER TABLE prerrequisitos RENAME CONSTRAINT "distinct_nodes" TO nodos_distintos;
ALTER TABLE actividades_familiares RENAME CONSTRAINT "FamilyActivity_institutionId_familyId_studentId_fkey" TO actividades_familiares_institucion_id_familiar_id_estudian_fkey;
ALTER TABLE actividades_familiares RENAME CONSTRAINT "FamilyActivity_pkey" TO actividades_familiares_pkey;
ALTER TABLE vinculos_familiares RENAME CONSTRAINT "FamilyLink_institutionId_familyId_fkey" TO vinculos_familiares_institucion_id_familiar_id_fkey;
ALTER TABLE vinculos_familiares RENAME CONSTRAINT "FamilyLink_institutionId_studentId_fkey" TO vinculos_familiares_institucion_id_estudiante_id_fkey;
ALTER INDEX "FamilyLink_institutionId_studentId_idx" RENAME TO vinculos_familiares_institucion_id_estudiante_id_idx;
ALTER TABLE vinculos_familiares RENAME CONSTRAINT "FamilyLink_pkey" TO vinculos_familiares_pkey;
ALTER TABLE asignaciones_grupo RENAME CONSTRAINT "GroupAssignment_competencyId_fkey" TO asignaciones_grupo_competencia_id_fkey;
ALTER INDEX "GroupAssignment_competencyId_idx" RENAME TO asignaciones_grupo_competencia_id_idx;
ALTER TABLE asignaciones_grupo RENAME CONSTRAINT "GroupAssignment_institutionId_groupId_fkey" TO asignaciones_grupo_institucion_id_grupo_id_fkey;
ALTER TABLE asignaciones_grupo RENAME CONSTRAINT "GroupAssignment_pkey" TO asignaciones_grupo_pkey;
ALTER TABLE miembros_grupo RENAME CONSTRAINT "GroupMember_institutionId_groupId_fkey" TO miembros_grupo_institucion_id_grupo_id_fkey;
ALTER TABLE miembros_grupo RENAME CONSTRAINT "GroupMember_institutionId_userId_fkey" TO miembros_grupo_institucion_id_usuario_id_fkey;
ALTER INDEX "GroupMember_institutionId_userId_idx" RENAME TO miembros_grupo_institucion_id_usuario_id_idx;
ALTER TABLE miembros_grupo RENAME CONSTRAINT "GroupMember_pkey" TO miembros_grupo_pkey;
ALTER TABLE instituciones RENAME CONSTRAINT "Institution_pkey" TO instituciones_pkey;
ALTER TABLE membresias RENAME CONSTRAINT "Membership_institutionId_fkey" TO membresias_institucion_id_fkey;
ALTER TABLE membresias RENAME CONSTRAINT "Membership_pkey" TO membresias_pkey;
ALTER TABLE membresias RENAME CONSTRAINT "Membership_userId_fkey" TO membresias_usuario_id_fkey;
ALTER INDEX "Membership_userId_idx" RENAME TO membresias_usuario_id_idx;
ALTER INDEX "one_open_task" RENAME TO una_tarea_abierta;
ALTER TABLE prerrequisitos RENAME CONSTRAINT "Prerequisite_dependentId_fkey" TO prerrequisitos_dependiente_id_fkey;
ALTER INDEX "Prerequisite_dependentId_idx" RENAME TO prerrequisitos_dependiente_id_idx;
ALTER TABLE prerrequisitos RENAME CONSTRAINT "Prerequisite_pkey" TO prerrequisitos_pkey;
ALTER TABLE prerrequisitos RENAME CONSTRAINT "Prerequisite_priorId_fkey" TO prerrequisitos_previa_id_fkey;
ALTER TABLE pistas_recuperacion RENAME CONSTRAINT "progressive_hint" TO pista_progresiva;
ALTER TABLE misiones_completadas RENAME CONSTRAINT "QuestCompletion_institutionId_studentId_fkey" TO misiones_completadas_institucion_id_estudiante_id_fkey;
ALTER TABLE misiones_completadas RENAME CONSTRAINT "QuestCompletion_pkey" TO misiones_completadas_pkey;
ALTER TABLE preguntas RENAME CONSTRAINT "Question_competencyId_fkey" TO preguntas_competencia_id_fkey;
ALTER INDEX "Question_competencyId_idx" RENAME TO preguntas_competencia_id_idx;
ALTER TABLE preguntas RENAME CONSTRAINT "Question_pkey" TO preguntas_pkey;
ALTER TABLE variantes_pregunta RENAME CONSTRAINT "QuestionVariant_pkey" TO variantes_pregunta_pkey;
ALTER TABLE variantes_pregunta RENAME CONSTRAINT "QuestionVariant_questionId_version_fkey" TO variantes_pregunta_pregunta_id_version_fkey;
ALTER INDEX "QuestionVariant_questionId_version_prompt_key" RENAME TO variantes_pregunta_pregunta_id_version_enunciado_key;
ALTER TABLE versiones_pregunta RENAME CONSTRAINT "QuestionVersion_pkey" TO versiones_pregunta_pkey;
ALTER TABLE versiones_pregunta RENAME CONSTRAINT "QuestionVersion_questionId_fkey" TO versiones_pregunta_pregunta_id_fkey;
ALTER TABLE recuperaciones RENAME CONSTRAINT "Recovery_diagnosticId_fkey" TO recuperaciones_diagnostico_id_fkey;
ALTER TABLE recuperaciones RENAME CONSTRAINT "recovery_limits" TO limites_recuperacion;
ALTER TABLE recuperaciones RENAME CONSTRAINT "Recovery_pkey" TO recuperaciones_pkey;
ALTER TABLE nodos_recuperacion RENAME CONSTRAINT "recovery_progress" TO avance_recuperacion;
ALTER TABLE pistas_recuperacion RENAME CONSTRAINT "RecoveryHint_pkey" TO pistas_recuperacion_pkey;
ALTER TABLE pistas_recuperacion RENAME CONSTRAINT "RecoveryHint_taskId_fkey" TO pistas_recuperacion_tarea_id_fkey;
ALTER TABLE nodos_recuperacion RENAME CONSTRAINT "RecoveryNode_competencyId_fkey" TO nodos_recuperacion_competencia_id_fkey;
ALTER INDEX "RecoveryNode_competencyId_idx" RENAME TO nodos_recuperacion_competencia_id_idx;
ALTER INDEX "RecoveryNode_diagnosticId_competencyId_key" RENAME TO nodos_recuperacion_diagnostico_id_competencia_id_key;
ALTER TABLE nodos_recuperacion RENAME CONSTRAINT "RecoveryNode_diagnosticId_fkey" TO nodos_recuperacion_diagnostico_id_fkey;
ALTER TABLE nodos_recuperacion RENAME CONSTRAINT "RecoveryNode_pkey" TO nodos_recuperacion_pkey;
ALTER INDEX "RecoveryTask_diagnosticId_number_key" RENAME TO tareas_recuperacion_diagnostico_id_numero_key;
ALTER TABLE tareas_recuperacion RENAME CONSTRAINT "RecoveryTask_diagnosticId_ordinal_fkey" TO tareas_recuperacion_diagnostico_id_ordinal_fkey;
ALTER INDEX "RecoveryTask_diagnosticId_ordinal_idx" RENAME TO tareas_recuperacion_diagnostico_id_ordinal_idx;
ALTER TABLE tareas_recuperacion RENAME CONSTRAINT "RecoveryTask_pkey" TO tareas_recuperacion_pkey;
ALTER TABLE tareas_recuperacion RENAME CONSTRAINT "RecoveryTask_questionId_version_position_fkey" TO tareas_recuperacion_pregunta_id_version_posicion_fkey;
ALTER INDEX "RecoveryTask_questionId_version_position_idx" RENAME TO tareas_recuperacion_pregunta_id_version_posicion_idx;
ALTER TABLE grupos_escolares RENAME CONSTRAINT "SchoolGroup_institutionId_fkey" TO grupos_escolares_institucion_id_fkey;
ALTER INDEX "SchoolGroup_institutionId_name_key" RENAME TO grupos_escolares_institucion_id_nombre_key;
ALTER TABLE grupos_escolares RENAME CONSTRAINT "SchoolGroup_pkey" TO grupos_escolares_pkey;
ALTER INDEX "Session_expiresAt_idx" RENAME TO sesiones_expira_en_idx;
ALTER TABLE sesiones RENAME CONSTRAINT "Session_pkey" TO sesiones_pkey;
ALTER TABLE sesiones RENAME CONSTRAINT "Session_userId_fkey" TO sesiones_usuario_id_fkey;
ALTER INDEX "Session_userId_idx" RENAME TO sesiones_usuario_id_idx;
ALTER TABLE usuarios RENAME CONSTRAINT "User_pkey" TO usuarios_pkey;
ALTER INDEX "User_username_key" RENAME TO usuarios_nombre_usuario_key;
ALTER TABLE competencias RENAME CONSTRAINT "valid_grade" TO grado_valido;
ALTER TABLE versiones_pregunta RENAME CONSTRAINT "valid_revision" TO version_valida;
ALTER TABLE variantes_pregunta RENAME CONSTRAINT "valid_variant" TO variante_valida;

ALTER TRIGGER check_prerequisite ON prerrequisitos RENAME TO validar_prerrequisito;
ALTER FUNCTION check_prerequisite() RENAME TO validar_prerrequisito;
CREATE OR REPLACE FUNCTION validar_prerrequisito() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(2603, 1);
  IF EXISTS (
    WITH RECURSIVE alcanzables(id) AS (
      SELECT NEW.dependiente_id
      UNION
      SELECT p.dependiente_id FROM prerrequisitos p JOIN alcanzables a ON p.previa_id = a.id
    )
    SELECT 1 FROM alcanzables WHERE id = NEW.previa_id
  ) THEN
    RAISE EXCEPTION 'prerequisite_cycle' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

COMMIT;
