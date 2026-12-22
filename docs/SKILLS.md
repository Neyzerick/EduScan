# Skills locales de EduScan

Codex descubre cada `.agents/skills/<nombre>/SKILL.md` desde el directorio del proyecto. Usa solo las Skills que correspondan a la tarea. El archivo [skills-lock.json](../skills-lock.json) registra origen, ruta, commit y hash de cada copia.

| Skill | Fuente oficial | Cuándo usarla |
| --- | --- | --- |
| frontend-design | [Anthropic](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design) | Diseñar pantallas y componentes a partir de la referencia pertinente. |
| webapp-testing | [Anthropic](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/webapp-testing) | Probar interacciones en una aplicación local con datos ficticios. |
| web-design-guidelines | [Vercel](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/web-design-guidelines) | Revisar accesibilidad y usabilidad con la guía incluida. |
| vercel-react-best-practices | [Vercel](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/react-best-practices) | Revisar rendimiento, carga de datos y renderizado en React y Next.js. |
| vercel-composition-patterns | [Vercel](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/composition-patterns) | Simplificar composición, estado y propiedades de componentes. |
| supabase-postgres-best-practices | [Supabase](https://github.com/supabase/agent-skills/tree/c9be0e931b7930f7d02126d04774d904c381e7d7/skills/supabase-postgres-best-practices) | Revisar consultas, índices y esquemas de PostgreSQL local con Prisma. No requiere contratar Supabase. |

## Procedencia y ejecución

Se usó la [CLI oficial de Vercel](https://github.com/vercel-labs/skills) con alcance de proyecto, sin instalación global y con los scripts de instalación de npm desactivados. La versión 1.11.0 declara tar, yaml y nostics como dependencias directas. Son dependencias de la CLI.

```sh
npx --yes skills@1.11.0 add anthropics/skills --skill frontend-design webapp-testing -a codex -y
npx --yes skills@1.11.0 add vercel-labs/agent-skills --skill web-design-guidelines vercel-react-best-practices vercel-composition-patterns -a codex -y
npx --yes skills@1.11.0 add supabase/agent-skills --skill supabase-postgres-best-practices -a codex -y
```

Estos comandos pueden obtener revisiones nuevas. Antes de actualizar, revisa los cambios en las instrucciones, scripts, dependencias y archivo de bloqueo.

Solo webapp-testing incluye scripts. Su auxiliar Python `scripts/with_server.py` usa la biblioteca estándar y ejecuta comandos de servidor con `shell=True`. Usa comandos locales de confianza. Los tres ejemplos requieren Playwright para Python y Chromium. Adapta sus rutas de salida y puertos a Windows y evita capturar datos personales o secretos. Playwright no estaba instalado durante la revisión. Se comprobó la ayuda del auxiliar sin iniciar servidores.

## Verificación

Al comparar con los commits oficiales, la CLI omitió únicamente los archivos `metadata.json` de vercel-composition-patterns y vercel-react-best-practices. Las instrucciones y reglas coinciden al normalizar los saltos de línea.

Desde la raíz, ejecuta `npx skills@1.11.0 list -a codex` y compara las seis entradas con la tabla. En la instalación inicial, la consulta `skills/list` de Codex con recarga forzada devolvió las seis habilitadas sin errores. Si alguna falta en una sesión abierta, reinicia Codex según la [guía oficial de descubrimiento](https://developers.openai.com/codex/skills/).
