Type: task
ID: T001
Name: Preparar usuarios, roles y propiedad
Spec: 006-autenticacion-y-control-de-acceso-por-asesor
Status: Completed
Date: 2026-12-01 18:55
Branch: task/006-t001-preparar-usuarios-roles-y-propiedad
Depends on: -
Covers: R3, R12

## Description
Esta tarea prepara la persistencia necesaria para usuarios, roles y propietarios. Incluye el modelo de usuarios y las relaciones con prospectos y cotizaciones, el aprovisionamiento seguro del administrador y la migración de los registros históricos sin propietario.

El cambio conserva los datos existentes y evita almacenar credenciales del administrador en archivos versionados.

## To do
- [x] Revisar las tablas compartidas de usuarios, prospectos y cotizaciones y definir las columnas y relaciones necesarias.
- [x] Crear migraciones Flyway versionadas para roles, propietarios y compatibilidad con los registros existentes.
- [x] Aprovisionar el único administrador mediante configuración o semilla de despliegue sin credenciales versionadas.
- [x] Asignar al administrador todos los prospectos y cotizaciones históricos sin propietario preservando sus datos.

## Test (acceptance criteria)
- [x] Las migraciones crean o ajustan el esquema compartido sin perder datos ni requerir cambios SQL manuales.
- [x] Después de aplicar la migración, los prospectos y cotizaciones históricos sin propietario quedan asociados al administrador.
- [x] El despliegue puede aprovisionar el administrador mediante variables de entorno y no contiene sus credenciales en el repositorio.

