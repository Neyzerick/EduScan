# Plan de mockups de EduScan

Propuesta de diseño basada en la [visión](VISION.md), el [estado actual](ESTADO.md) y las [18 referencias visuales](PROYECTO.md). Cada etapa termina con una prueba del prototipo antes de decidir qué implementar. Los números indican referencias que se pueden reutilizar.

## 1. Primer prototipo · De la dificultad a la autonomía

**Pregunta de diseño** — ¿Puede un estudiante explicar qué se busca, elegir una ayuda y resolver después un problema nuevo sin ella?

Usar como hilo conductor la misión del teleférico de La Paz. Preparar seis vistas enlazadas para móvil y escritorio. Los ejemplos son ficticios y requieren revisión docente.

| Vista | Qué mostrar y qué puede hacer el estudiante | Referencias |
| --- | --- | --- |
| 1. Inicio | Continuar desde el último paso o empezar un reto breve. | 01, 18 |
| 2. Comprender | Leer «Hay 56 personas y caben 8 por cabina. ¿Cuántas cabinas se necesitan?». Identificar la incógnita y distinguir personas de cabinas. | 02, 04, 05 |
| 3. Explorar | Reutilizar las cabinas interactivas de EduQuest. Si responde 8, preguntar «¿Qué representa el 8?» antes de sugerir una causa. | 03, 10 |
| 4. Elegir apoyo | Mostrar una recomendación con su motivo. Permitir reintentar, aclarar el enunciado o formar grupos de 8. Si el agrupamiento sigue costando, comprobar la multiplicación relacionada. | 06, 08, 09 |
| 5. Resolver sin ayuda | Proponer otro contexto, por ejemplo repartir 54 mandarinas en bolsas de 6. Ocultar pistas y materiales. Preparar otra variante inédita con un resultado distinto para la regla piloto de EduVerify. | 07 |
| 6. Ver progreso | Diferenciar «Practiqué con ayuda», «Lo resolví sin ayuda» y «Volveré a comprobarlo». Mostrar el próximo paso y permitir retomar la sesión. | 11, 17 |

**Prueba de salida** — Observar si el niño identifica la unidad, encuentra la ayuda, puede continuar tras equivocarse y entiende su progreso sin instrucciones del adulto. Registrar por separado la facilidad de uso y el desempeño matemático. Una respuesta aislada no basta para determinar la causa del error.

## 2. Ampliaciones por prioridad

| Orden | Entrega propuesta | Cómo decidir si funciona |
| --- | --- | --- |
| 2. EduQuest y EduPlay | Reutilizar las tres misiones. Diseñar un cierre que muestre intentos, pistas y un siguiente reto, separado de la insignia (10, 11, 17). | El estudiante distingue completar una misión de demostrar dominio. Definir antes qué evidencia mínima guardar. Hoy EduQuest solo persiste la finalización. |
| 3. EduTeacher y EduFamily | Usar el mismo caso para un resumen grupal, una ficha docente con evidencia y acción sugerida, y una actividad familiar con objetos de casa (12, 13, 15, 16). | El docente identifica qué conviene comprobar y el familiar puede explicar cómo acompañar sin dar la respuesta. |
| 4. EduAlert | Crear una vista de revisión docente con patrones repetidos, evidencia insuficiente y opciones para confirmar seguimiento o descartar el aviso (13, 15). | El docente entiende por qué apareció el aviso y puede cuestionarlo. Acordar umbrales con docentes antes de automatizar. |
| 5. EduOffline | Prototipar pérdida de conexión, trabajo pendiente de envío y sincronización (18). Desde la primera etapa, incluir la interrupción y reanudación en cada flujo. | El niño distingue lo guardado de lo pendiente. Verificar más adelante en dispositivos reales la recuperación sin duplicados y la privacidad en equipos compartidos. |
| 6. Acceso y administración | Crear las referencias que faltan para ingreso, recuperación de acceso y administración general. Reutilizar el panel de centro (14) para revisar altas y permisos. | Cada rol reconoce su ámbito y puede corregir un formulario sin perder los datos válidos. |

## Forma de trabajo

1. Bocetar primero en baja fidelidad. Para cada vista anotar decisión, respuesta esperada, errores posibles y alternativa accesible por teclado o tacto.
2. Revisar con docentes de 5.º y 6.º la equivalencia de problemas y el lenguaje. Probar el recorrido con estudiantes con autorización y datos ficticios. Evitar registrar información identificable.
3. Ajustar el prototipo y aplicar la identidad visual existente. Preparar un prompt solo cuando haga falta una referencia nueva. Conservar los originales.
4. Antes de desarrollar, separar cambios visuales, cambios de lógica y datos necesarios. Validar posteriormente la autonomía con un problema nuevo en otra sesión.
