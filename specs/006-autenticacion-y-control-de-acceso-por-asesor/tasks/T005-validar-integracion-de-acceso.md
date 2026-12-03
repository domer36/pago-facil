Type: task
ID: T005
Name: Validar integración de acceso
Spec: 006-autenticacion-y-control-de-acceso-por-asesor
Status: Completed
Date: 2026-12-01 18:55
Branch: task/006-t005-validar-integracion-de-acceso
Depends on: T003, T004
Covers: R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12

## Description
Esta tarea verifica el sistema completo desde el entorno integrado, combinando registro, sesión, autorización, propiedad de datos y migración histórica. El objetivo es confirmar que el frontend y las API mantienen el mismo aislamiento de datos y comportamiento esperado.

Las pruebas deben reproducir casos positivos y negativos para asesores y administrador.

## To do
- [x] Agregar o ajustar pruebas unitarias y e2e necesarias en los servicios backend y Angular.
- [x] Ejecutar las validaciones de migración y arranque integrado con Docker Compose.
- [x] Verificar manual y automáticamente los recorridos de registro, inicio/cierre de sesión y navegación protegida.
- [x] Probar aislamiento de prospectos, cotizaciones y métricas para asesor y administrador.
- [x] Ejecutar las suites de componentes afectados y documentar cualquier incidencia observable.

## Test (acceptance criteria)
- [x] Las pruebas cubren registro válido e inválido, correo duplicado, contraseña corta y prohibición de elevar a administrador.
- [x] Las pruebas cubren sesión de asesor y administrador, expiración al cerrar navegador, cierre explícito y rechazo de APIs no autenticadas.
- [x] Los casos negativos demuestran que un asesor no puede consultar ni seleccionar datos ajenos ni invocar operaciones protegidas.
- [x] Después de aplicar la migración, todos los registros históricos conservan datos y quedan asociados al administrador.
- [x] El entorno integrado inicia con Docker Compose y las suites relevantes pasan para backend, frontend y dashboard.

