# GEMINI.md — Memoria Permanente (Hospital Registry API)

## 1. Stack y Base de Datos
- **Runtime y Framework**: Node.js CommonJS (`require` / `module.exports`), Express 4 en puerto `3000`, prefijo `/api/v1`.
- **Base de Datos y ORM**: PostgreSQL en **Neon** sobre puerto **443** (`@prisma/adapter-neon` + `@neondatabase/serverless` + `ws`) usando **Prisma ORM v6** (`@prisma/client@6`).
- **Conexión única**: Usar siempre `getPrisma()`, `connectDb()` y `closeDb()` desde `src/config/db.js`. En servicios, recibir `{ prisma }` por inyección (fábricas `create*Service({ prisma })`).
- **Esquema (`prisma/schema.prisma`)**: **13 tablas** (`roles`, `users`, `doctors`, `patients`, `medical_records`, `encounters`, `hospital_areas`, `beds`, `bed_assignments`, `clinical_pathologies`, `encounter_diagnoses`, `medical_evolutions`, `death_records`) y **7 enums** (`PatientGender`, `AdmissionOrigin`, `CareType`, `EncounterStatus`, `DischargeStatus`, `BedStatus`, `DiagnosisType`).
- **Validación y Seguridad**: Zod v4, `bcrypt` y `jsonwebtoken` (JWT Bearer).
- **Prohibido**: NO usar Sequelize ni MySQL (`src/models/` y `sql/` son legado inactivo).

## 2. Arquitectura Modular (`src/`)
- **6 módulos activos** en `src/modules/`: `auth`, `profile`, `patients`, `clinical`, `facilities`, `staff`.
- Cada módulo sigue el patrón de 4 archivos:
  - `*.routes.js`: define rutas Express y encadena middlewares (`authenticate`, `requireRole`, `validateRequest`).
  - `*.schema.js`: esquemas Zod para `body`, `params` y `query`.
  - `*.controller.js`: usa `asyncHandler`, lee `req.validated` / `req.auth` y devuelve `{ success: true, data }`.
  - `*.service.js`: lógica de negocio y consultas Prisma vía `{ prisma }`.
- **Middlewares clave** (`src/middlewares/`):
  - `authMiddleware.js` (`authenticate`): verifica JWT Bearer -> `401` (`AUTH_REQUIRED`, `TOKEN_INVALID`, `TOKEN_EXPIRED`) e inyecta `req.auth`.
  - `roleMiddleware.js` (`requireRole(...roles)`): verifica `req.auth.rol` -> `403` (`ROLE_FORBIDDEN`).
  - `validateRequest.js`: valida con Zod -> `400` (`VALIDATION_ERROR`) y guarda en `req.validated[source]`.
  - `errorHandler.js`: centraliza `AppError` (`src/utils/AppError.js`), `ZodError` (`400`) y errores Prisma (`P2002` -> `409`, `P2003` -> `409`, `P2025` -> `404`).

## 3. Reglas Obligatorias de Desarrollo
- **Fechas en Prisma**: Convertir SIEMPRE cualquier string de fecha con `new Date(valor)` antes de pasarlo a Prisma (`birth_date`, `admission_date`, `discharge_date`, `evolution_date`, `death_datetime`, etc.).
- **Archivos intocables**: NUNCA leer ni exponer `.env`; NO modificar `tests/`, `docs/` ni `src/config/swagger.js`.
- **Entrega obligatoria**: Al implementar o modificar cualquier endpoint, entregar siempre la guía exacta para probarlo en **Postman** (método, URL `http://localhost:3000/api/v1/...`, rol/Bearer Token requerido, Body JSON y código HTTP esperado).
