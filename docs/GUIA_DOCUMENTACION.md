# Guía para elaborar el PDF de la práctica

Use esta estructura en el PDF. Tome las capturas durante su propia ejecución; no se han generado evidencias en este documento.

1. **Carátula.** Capture la portada terminada; incluya SIS-719, práctica, el nombre **Gina Aguirre Mamani** y la fecha.
2. **Herramientas elegidas.** Capture `node --version`, `npm --version` y `git --version`; explique TypeScript, Express, SQLite, Vitest y herramientas de calidad.
3. **Instalación y configuración.** Capture `npm ci` y variables de entorno; explique `DATABASE_PATH` y puerto.
4. **Creación del proyecto y dependencias.** Muestre `package.json` y `npm ls --depth=0`; explique cada dependencia directa y herramienta de desarrollo.
5. **Repositorio de GitHub.** Capture la página del repositorio después de crearlo usted; explique el flujo de commits. No existe todavía un repositorio Git local en esta carpeta.
6. **Diseño de la arquitectura.** Muestre `docs/architecture.md` y el diagrama; explique las cuatro capas y la dirección de dependencias.
7. **Desarrollo por etapas.** Capture entidades, casos de uso, repositorios, presenter y composición en `src/infrastructure/http/server.ts`; explique las responsabilidades.
8. **Pruebas, calidad e integración continua.** Ejecute `npm test`, `npm run build`, `npm run lint`, `npm run format:check` y `npm run deps:check`; capture terminal y workflow. No afirme CI verde sin una corrida real en GitHub.
9. **Sistema funcionando.** Ejecute `npm run dev`, pruebe `/api/health`, `/api/expenses` y `/api/summary`; capture respuestas.
10. **Repositorio final.** Capture el estado final del repositorio GitHub y enumere funcionalidades. Requiere crear/publicar el repositorio manualmente.
11. **Cuestionario final.** Respuestas orientativas basadas en el código: (a) Clean Architecture separa políticas de detalles y apunta dependencias al dominio; (b) el dominio contiene entidades, categorías y validaciones; (c) los casos de uso coordinan operaciones usando interfaces; (d) SQLite persiste gastos y presupuestos mientras el adaptador en memoria permite pruebas aisladas; (e) CI automatiza pruebas, compilación, lint, formato y revisión de dependencias.
