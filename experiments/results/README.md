# results/ — salidas opcionales (no versionadas)

| Propiedad | Valor |
|-----------|--------|
| ¿Fundamenta el punto fijo? | **No** |
| ¿Participa en CI core? | **No** |
| ¿Reproducible offline? | Sí, mediante el motor activo en TypeScript y la API local |

**Nota de migración:** los scripts históricos opcionales en Python no forman parte de este repositorio Node.js/TypeScript; las auditorías activas se ejecutan directamente vía `src/iomEngine.ts` (`runInvarianceAudit`, `validateDomainMapping`, `scoreIndependentEval`), `src/protocolT0T4.ts` y `POST /api/invariance`.

Los JSON generados en esta carpeta **no** se versionan. Accuracy 1.0 sobre datos derivados de reglas es tautología informativa.
