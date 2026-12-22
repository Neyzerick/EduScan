# Visión de EduScan

EduScan busca detectar a tiempo vacíos de aprendizaje que una calificación puede ocultar. Empieza con matemáticas y comprensión de problemas en 5.º y 6.º de primaria en Bolivia. El éxito se mide por las competencias que el estudiante adquiere, recupera y puede aplicar por sí mismo en situaciones nuevas.

## Cómo interpretar el progreso

Una dificultad es una hipótesis. Ante un error de división, conviene contrastar la interpretación del enunciado, la agrupación y la multiplicación antes de elegir el refuerzo. Si faltan evidencias, hay que obtenerlas antes de concluir.

Distinguir el acierto al primer intento, el acierto tras reintentos, el uso de pistas, la ayuda significativa y la dificultad persistente. Comprobar después la autonomía con problemas nuevos equivalentes y adaptar el acompañamiento según la evidencia. Las insignias y las actividades completadas reflejan participación. Por sí solas no acreditan dominio.

## Alcance actual y evolución

La [verificación técnica local](ESTADO.md) describe lo probado. Los nombres del ecosistema expresan objetivos de producto y pueden agrupar funciones existentes.

| Área | Implementado | Objetivo futuro |
| --- | --- | --- |
| EduScan | [Motor determinista](MOTOR_ADAPTATIVO.md), diagnóstico por pasos, prerrequisitos, rutas, EduRead, EduThink y EduVerify. | Comprobar si el dominio se mantiene con el tiempo y se transfiere a otros contextos. |
| EduQuest y EduPlay | Misiones cotidianas, exploración interactiva, pistas, progreso e insignias. | Ampliar situaciones locales y fomentar curiosidad, perseverancia y confianza sin presión ni competencia negativa. |
| EduTeacher y EduFamily | Paneles, asignaciones, informes y actividades familiares. | Facilitar decisiones docentes individuales y grupales con menos carga administrativa. Explicar a las familias cómo ayudar en casa con lenguaje sencillo y sin etiquetas. |
| EduAlert | Hay registros de desempeño. | Detectar patrones persistentes de estancamiento, retroceso o dependencia de ayuda. Exigir evidencia suficiente y revisión humana. Excluir diagnósticos clínicos. |
| EduOffline | Hay reanudación de sesiones y pruebas en móvil emulado. | Permitir continuidad con conectividad inestable o ausente y dispositivos modestos en entornos urbanos y rurales. |

## Hipótesis por validar

- Contrastar con docentes la equivalencia de las variantes, la dificultad y la duración de los bloques. Comprobar si dos aciertos consecutivos sin ayuda predicen una resolución autónoma posterior.
- Observar si las pistas y misiones reducen la necesidad de asistencia en problemas inéditos. En EduQuest hoy se guarda la finalización, sin detalle de intentos ni pistas por misión.
- Evaluar con estudiantes, familias y docentes si entienden las indicaciones, pueden actuar sobre ellas y encuentran barreras de acceso.

## Criterio para decidir

Antes de implementar, identificar el problema, a quién beneficia el cambio y qué evidencia permitiría evaluar su efecto. Para niños, priorizar instrucciones breves, exploración y oportunidades de corregirse sin miedo. Proteger los datos de menores y minimizar su recopilación.

Reutilizar la [arquitectura existente](ARQUITECTURA.md) y preferir soluciones accesibles, mantenibles y de bajo costo. Justificar cualquier complejidad adicional o uso de IA por su aporte pedagógico. Mantener abierta la adaptación a otras áreas y países latinoamericanos sin anticipar su desarrollo.
