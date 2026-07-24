# Vínculo — MVP de evaluación pastoral

Demostración web responsive para el registro y seguimiento de evaluaciones de pastores por distrito. Abra `index.html` en un navegador para utilizarla. No requiere instalación.

## Capacidades demostradas

- Acceso simulado con dos roles: **Usuario de distrito** y **Administradora general**.
- Formulario de evaluación con cuatro áreas, escala 1–5 y validación antes del envío.
- Registros persistentes en el navegador del usuario (localStorage), incluyendo usuarios, pastores, formularios, configuración y evaluaciones.
- Dashboard individual y consolidado, métricas, comparativo por distrito y resultados por área.
- Administración funcional de formularios, pastores, usuarios/permisos y configuración.
- Publicación de formularios, activación/desactivación, filtros, detalle de evaluaciones y exportación CSV.
- Diseño responsive: navegación móvil, tarjetas y tablas adaptables.

## Configuración inicial aplicada

Se cargaron los pastores Erick Saldaña (Distrito Central), Smith Sanjur (Distrito Guabito), Oriel Pinzón (Distrito El Silencio), Javier Canoles (Distrito Almirante), Cristhian Hernández (Distrito La Costa) y José Núñez (Distrito Insular). El Pr. José Núñez es el Administrador Principal de la aplicación.

Los dos formularios activos son:

- **Mayordomía:** Sábado de Gratitud, iglesias participantes, entrega de recibos, líderes presentes en el conteo y uso de Control Interno.
- **MIPES:** plantación de iglesias iniciada, avance, Grupo Pequeño, plantador, votos de junta y equipo enviado.

### Administración de encuestas

Al entrar con la vista **Administradora general**, aparece la opción **Administrar encuestas**. Desde ahí se pueden crear departamentos, crear formularios con preguntas propias y abrirlos para registrar informes. Esta función guarda los cambios en el navegador como parte de la demostración; para uso simultáneo por varios pastores debe conectarse a la base de datos central propuesta.

## Propuesta para producción

| Capa | Propuesta |
| --- | --- |
| Frontend | Next.js + TypeScript + Tailwind CSS + Recharts |
| API | Next.js Route Handlers o NestJS |
| Base de datos | PostgreSQL con Prisma ORM |
| Identidad | Auth.js, con RBAC y recuperación de contraseña |
| Archivos/operación | Vercel + Supabase/Neon; almacenamiento S3 compatible |

## Conexión con Supabase

La aplicación ahora utiliza Supabase Auth y la base de datos central. Antes de abrirla, ejecute una sola vez el contenido de `supabase-permissions.sql` en Supabase > SQL Editor. Después, abra `index.html` e inicie sesión con una cuenta creada en Supabase Authentication.

Para activar las invitaciones desde la aplicación, publique la función `supabase/functions/invite-user/index.ts` como una Edge Function de Supabase llamada `invite-user`. Nunca copie la clave `service_role` al navegador.

Ejecute `supabase-report-updates.sql` antes de usar la edición de informes. El panel incluye exportaciones CSV, XLSX y PDF; los formularios se archivan para conservar los informes que ya los usan.

Ejecute también `supabase-roles.sql` para habilitar el rol Secretaría y el catálogo de roles personalizados. Las invitaciones por correo requieren que la aplicación esté publicada en una URL pública configurada en Supabase Authentication.

El teléfono es opcional. Para almacenarlo en el perfil y sincronizar el nombre visible del Administrador Principal en Supabase Authentication, ejecute `supabase-phone-display.sql` y vuelva a publicar la función `invite-user`.

### Roles

- **Administrador general**: acceso global, crea ciclos/formularios, gestiona usuarios, consulta y exporta resultados consolidados.
- **Usuario de distrito**: ve únicamente sus pastores asignados, registra evaluaciones y consulta su dashboard.

### Modelo de datos inicial

`users(id, name, email, role, district_id)` · `districts(id, name, region_id)` · `pastors(id, name, district_id, active)` · `forms(id, name, status, cycle_id)` · `questions(id, form_id, area, text, order)` · `evaluations(id, form_id, pastor_id, evaluator_id, status, submitted_at)` · `answers(id, evaluation_id, question_id, score, comment)` · `cycles(id, name, starts_at, ends_at)`.

Los permisos deben aplicarse también en el servidor: un usuario de distrito sólo puede consultar o crear evaluaciones vinculadas a su distrito. El dashboard se calcula con vistas o consultas agregadas filtradas por rol y distrito.

## Alcance recomendado del MVP real

1. Inicio de sesión, invitaciones y roles.
2. Catálogos de distritos y pastores; asignación de usuarios.
3. Constructor básico de formulario y ciclo de evaluación.
4. Captura, borrador, envío y auditoría de evaluaciones.
5. Dashboard individual/global, filtros y exportación CSV/PDF.

Después del MVP: notificaciones, comparativos por período, objetivos de mejora, adjuntos, firma de validación y panel regional.
