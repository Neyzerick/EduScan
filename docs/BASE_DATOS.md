# Base de datos de EduScan

En pgAdmin abre **eduscan → Schemas → public → Tables** y actualiza la lista. Las 22 tablas de la aplicación se agrupan así.

| Área | Tablas |
| --- | --- |
| Acceso | `usuarios`, `sesiones`, `instituciones`, `membresias` |
| Grupos y familias | `grupos_escolares`, `miembros_grupo`, `vinculos_familiares`, `asignaciones_grupo`, `actividades_familiares` |
| Catálogo | `competencias`, `prerrequisitos`, `preguntas`, `versiones_pregunta`, `variantes_pregunta` |
| Evaluación | `diagnosticos`, `ejercicios_diagnostico`, `respuestas_diagnostico` |
| Recuperación | `recuperaciones`, `nodos_recuperacion`, `tareas_recuperacion`, `pistas_recuperacion` |
| EduQuest | `misiones_completadas` |

La [migración de nombres](../apps/api/prisma/migrations/202612210001_nombres_espanol/migration.sql) renombra los objetos existentes. Prisma gestiona por separado `_prisma_migrations`. Las migraciones anteriores conservan sus nombres y contenido originales.

El [esquema de Prisma](../apps/api/prisma/schema.prisma) usa `@@map` y `@map` para vincular el código con PostgreSQL. Por ejemplo, el modelo `Usuario` consulta `usuarios` y el campo `username` corresponde a `nombre_usuario`. La API conserva sus rutas, campos y códigos de estado para que los clientes existentes sigan funcionando.

## Relaciones y reglas

La [migración F07](../apps/api/prisma/migrations/202612170006_reporting/migration.sql) vincula asignaciones con grupos y competencias. Cada actividad familiar se registra una sola vez por vínculo. Los informes se calculan sobre los intentos existentes, sin persistir copias de PDF.

En F06, la [migración de EduQuest](../apps/api/prisma/migrations/202612170005_quests/migration.sql) registra una finalización por institución, estudiante y misión. La insignia se deriva de esa fila. El progreso académico se calcula a partir de competencias acreditadas en las rutas.

PostgreSQL local con Prisma. Las migraciones de [identidad](../apps/api/prisma/migrations/202612170001_identity/migration.sql), [catálogo](../apps/api/prisma/migrations/202612170002_catalog/migration.sql), [diagnóstico](../apps/api/prisma/migrations/202612170003_diagnostics/migration.sql) y [recuperación](../apps/api/prisma/migrations/202612170004_recovery/migration.sql) cubren F01–F05. Cada diagnóstico conserva la membresía, límites y versión de reglas. Su ruta guarda competencias ordenadas, rachas, tareas versionadas y pistas por nivel. Solo puede haber una tarea abierta por ruta.

| Área | Relaciones e invariantes |
| --- | --- |
| Acceso | Una membresía une usuario, institución y rol. El permiso de administrador general pertenece al ámbito de plataforma. |
| Acompañamiento | Cada grupo pertenece a una institución y vincula docentes y estudiantes. El vínculo familiar autorizado identifica al adulto y al estudiante de la misma institución. |
| Catálogo | Una competencia indica grado. Cada arista única va del prerrequisito a la competencia dependiente. Una versión de pregunta conserva objetivo, dificultad, solución, pasos y pistas. |
| Evidencia | Una sesión pertenece a un estudiante y registra modo y estado. Cada intento conserva versión de pregunta, respuestas por paso, ayudas y resultado. Una clave única de envío por sesión evita duplicados. |
| Decisión | Cada decisión referencia evidencia, versión de reglas, motivo y siguiente acción. La ruta ordena actividades por competencia y registra su estado. |
| Seguimiento | Los resultados de misiones, logros y actividades familiares se asocian al estudiante. Los informes se derivan de la evidencia autorizada. |

Toda relación académica debe conservar el ámbito institucional. Validar ese ámbito en claves y consultas, también al agregar datos. Conservar versiones usadas para reproducir decisiones históricas. Separar identidad de evidencia y evitar datos personales en registros técnicos. Definir retención y eliminación antes de usar datos reales.
