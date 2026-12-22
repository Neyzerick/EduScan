# Arquitectura propuesta

Un repositorio con npm workspaces y TypeScript estricto. Next.js App Router, React y Tailwind CSS presentan la interfaz. Una única aplicación NestJS concentra el negocio y accede a PostgreSQL local mediante Prisma ORM.

## Límites del monolito

- **Identidad e instituciones** resuelve sesión, roles y relaciones autorizadas.
- **Catálogo** mantiene competencias, prerrequisitos y versiones de preguntas.
- **Aprendizaje** coordina sesiones, evaluación, recuperación y verificación. El [motor](MOTOR_ADAPTATIVO.md) recibe evidencia y devuelve decisiones sin acceso directo a red o almacenamiento.
- **Progreso y misiones** deriva avances y logros de resultados registrados.
- **Seguimiento** prepara vistas por rol, actividades familiares e informes PDF.

## Recorrido de una respuesta

1. La interfaz envía el intento y la respuesta. El controlador valida la entrada y la sesión.
2. El caso de uso comprueba la pertenencia y el modo de trabajo. El dominio aplica las reglas del catálogo vigente para ese intento.
3. La capa de persistencia guarda evidencia y decisión en una transacción. Una repetición del envío devuelve el resultado anterior.
4. La API devuelve solo el contenido autorizado para el siguiente paso. La solución queda en el servidor durante la evaluación.

Los módulos colaboran mediante servicios internos. Los componentes visuales no consultan Prisma ni deciden el dominio de una competencia.
