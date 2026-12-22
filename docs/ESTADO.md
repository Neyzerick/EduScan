# Estado de EduScan

**EduQuest** — Las tres misiones tienen ilustraciones, materiales interactivos, dos pistas opcionales y revisión de la solución tras completar el reto. Se conservan las reglas y la acreditación del servidor. En Chrome a 1366 y 390 px se probaron los tres materiales, la corrección de un intento en el mercado, la insignia y su persistencia en el informe. Pasaron las comprobaciones automáticas de accesibilidad, compilación, ESLint y Prettier del módulo.

**Etapa actual** — [F09](fases/F09.md) completada técnicamente. El sistema visual incluye a Killa, componentes compartidos con EduQuest y el taller de fracciones en `/diseno`. Pasaron compilación web, ESLint de los componentes y el recorrido estudiantil con axe en Chrome a 1366 y 390 px. Queda validar la propuesta con estudiantes. Ver [configuración local](fases/F01.md), [acceso inicial](fases/F02.md), [paneles e informes](fases/F07.md) y [verificación F08](fases/F08.md).

**PostgreSQL local** — EduScan usa el servicio automático de Windows en el puerto 5432. La instancia anterior está detenida y se conservan los respaldos privados en `.local/`.

**Validación de altas** — El portal señala campos inválidos y duplicados. Se verificaron con PostgreSQL el rechazo de datos inválidos y la normalización de nombres. En Chrome se corrigieron y guardaron una cuenta y un grupo sin recargar, se comprobaron selecciones obligatorias y pasaron los cuatro paneles. Compilación, ESLint y Prettier aprobados.

**Nombres en español** — La séptima migración renombró las [22 tablas de EduScan](BASE_DATOS.md), sus columnas, tipos, valores enumerados, índices y restricciones. Se tradujeron modelos, módulos, componentes y lógica interna conservando el contrato de la API. Los datos coincidieron con el respaldo antes y después de las pruebas. Prisma no detectó diferencias de esquema y `npm run verify` pasó con 20 pruebas.

**Verificación F01** — Pasaron instalación limpia con npm ci, generación de Prisma, ESLint, Prettier, tipos, pruebas y compilación. La prueba de integración confirmó HTTP 200 en `/api/v1/health` con consulta real y estado conectado en la web. Se probaron también HTTP 400 por parámetros inválidos y 503 sin base configurada. Git excluye credenciales y datos locales.

**Verificación F02** — Compilación, tipos, ESLint, Prettier, pruebas básicas e integración aprobadas. Con cinco roles y dos instituciones se comprobaron permisos, aislamiento entre grupos y centros, vínculos familiares, caducidad, revocación y bloqueo tras retirar la membresía. La web permitió ingresar y cerrar sesión, rechazó un origen ajeno y no aceptó la cookie revocada. Se verificó el alta del primer administrador y el rechazo de un segundo. Las siete tablas quedaron vacías tras las pruebas.

**Verificación F03** — Pasaron compilación, tipos, ESLint, Prettier, pruebas básicas e integración. Con ejemplos ficticios de ambos grados se verificaron permisos, orden de prerrequisitos sin repeticiones y rechazo de ciclos, autorreferencias y duplicados. Dos enlaces opuestos concurrentes produjeron una sola alta. Dos ediciones simultáneas conservaron la versión original y generaron versiones 2 y 3.

**Verificación F04** — Pasaron compilación, tipos, ESLint, Prettier, ocho pruebas básicas y la integración completa. La API distinguió comprensión, operación, cálculo, evidencia insuficiente y acierto. Con 40 respuestas en ocho problemas ficticios se comprobaron adaptación, acceso exclusivo del titular, pausas manuales y por límites, reanudación del paso, conservación de la versión presentada y reenvíos simultáneos sin duplicar el avance.

**Verificación F05** — Pasaron compilación, tipos, ESLint, Prettier, ocho pruebas básicas y la integración completa. La prueba con dos competencias verificó el orden de refuerzo, tres pistas sin duplicados, práctica asistida sin acreditación, bloqueo de ayudas en EduVerify, reinicio de racha y retorno al refuerzo. Se probaron seis retos distintos, pausa, falta de variantes inéditas, reanudación tras ampliar el catálogo y acreditación con dos aciertos consecutivos por competencia. Una ruta posterior omitió el prerrequisito acreditado.

**Verificación F06** — Pasaron compilación, tipos, ESLint, Prettier, ocho pruebas básicas e integración. En Chrome con Playwright, dos estudiantes ficticios completaron evaluación, pausa y reanudación, práctica con pista, verificación sin ayuda y misión. Se comprobó el progreso tras recargar en escritorio (1366 × 900) y móvil emulado (390 × 844). La API registró una sola finalización ante dos envíos simultáneos y mantuvo intacta la evidencia de autonomía.

**Verificación F07** — Pasaron compilación, tipos, ESLint, Prettier, ocho pruebas básicas e integración. En Chrome se comprobaron los cuatro paneles, la asignación docente, el filtro de grupo, EduFamily en ancho móvil y las descargas de PDF grupal e individual. Con dos grupos ficticios se verificaron los totales por período en hora boliviana, los agregados sin fichas del administrador general y el rechazo de descargas ajenas o con vínculo revocado. Los períodos anteriores se consultan con la matrícula actual.

**Verificación F08** — Pasó `npm run verify` con ambos grados y los cinco roles. Se comprobó la reanudación de sesiones, el aislamiento de informes entre instituciones y la accesibilidad automática en 11 vistas. El informe de 30 estudiantes y 600 intentos pasó de 16 a 5 lecturas y registró un p95 de 14,38 ms en la ejecución final. Los umbrales son provisionales. `npm audit` no reportó vulnerabilidades.

| Fase | Entrega | Estado |
| --- | --- | --- |
| [F01](fases/F01.md) | Arquitectura y configuración | Completada |
| [F02](fases/F02.md) | Autenticación, usuarios e instituciones | Completada |
| [F03](fases/F03.md) | Competencias, preguntas y prerrequisitos | Completada (técnica) |
| [F04](fases/F04.md) | Evaluación adaptativa y comprensión lectora | Completada (técnica) |
| [F05](fases/F05.md) | Motor de recuperación, tutor y reevaluación | Completada (técnica) |
| [F06](fases/F06.md) | Interfaces del estudiante y gamificación | Completada (técnica) |
| [F07](fases/F07.md) | Docentes, administración, familias y reportes | Completada (técnica) |
| [F08](fases/F08.md) | Pruebas integrales, seguridad y optimización | Completada (técnica local) |
| [F09](fases/F09.md) | Identidad visual infantil y componentes reutilizables | Completada (técnica local) |

## Decisiones pendientes

- Validar con responsables pedagógicos las competencias y la equivalencia de variantes antes de usar contenido real. Los casos de F03 son solo de prueba.
- Validar pedagógicamente los límites piloto de F04 (10 minutos o 5 problemas por bloque y dificultad inicial 2 de 3) y los dos aciertos consecutivos sin ayuda de F05.
- Antes del piloto, acordar retención de datos, permisos definitivos y objetivos de rendimiento.

Al cerrar una fase, registrar aquí la evidencia de aceptación, los bloqueos restantes y el siguiente paso.
