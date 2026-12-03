Type: task
ID: T004
Name: Segmentar prospectos, cotizaciones y dashboard
Spec: 006-autenticacion-y-control-de-acceso-por-asesor
Status: Completed
Date: 2026-12-01 18:55
Branch: task/006-t004-segmentar-prospectos-cotizaciones-y-dashboard
Depends on: T001, T002
Covers: R8, R9, R11

## Description
Esta tarea aplica el alcance de datos a los listados y operaciones de prospectos, cotizaciones y dashboard. El asesor recibe únicamente sus registros, mientras que el administrador consulta datos globales sin cambiar los permisos de modificación sobre datos ajenos.

Las cotizaciones nuevas conservan al usuario autenticado que las guarda, aunque el actor sea el administrador.

## To do
- [x] Asignar cada prospecto nuevo al usuario autenticado y filtrar sus consultas y selecciones según asesor o administrador.
- [x] Asignar cada cotización guardada al usuario autenticado y filtrar consultas según asesor o administrador.
- [x] Asegurar que el administrador conserve acceso global de consulta sin habilitar modificación o baja de registros ajenos.
- [x] Aplicar filtros de propietario y rol a métricas, prospectos frecuentes y solicitudes recientes del dashboard.

## Test (acceptance criteria)
- [x] Un asesor solo puede consultar y seleccionar sus propios prospectos y cotizaciones, incluso mediante llamadas directas a las APIs.
- [x] El administrador puede consultar y seleccionar prospectos y cotizaciones de cualquier usuario, pero no modifica ni da de baja datos ajenos.
- [x] Cada cotización guardada queda asociada al usuario autenticado que realizó el guardado.
- [x] Las métricas y listados del dashboard muestran únicamente datos propios para asesores y datos globales para el administrador.

