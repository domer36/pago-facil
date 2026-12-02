Type: task
ID: T002
Name: Implementar autenticación y autorización backend
Spec: 006-autenticacion-y-control-de-acceso-por-asesor
Status: Completed
Date: 2026-12-01 18:55
Branch: task/006-t002-implementar-autenticacion-y-autorizacion-backend
Depends on: T001
Covers: R1, R2, R4, R7, R8, R9, R10

## Description
Esta tarea incorpora el registro, el inicio y cierre de sesión y la autorización central en las API NestJS. Las validaciones públicas, el hash seguro de contraseñas y los permisos por rol y propietario deben aplicarse independientemente de la protección de la interfaz.

La implementación impide elevar el rol desde el registro público y rechaza solicitudes sin sesión o sin permisos suficientes.

## To do
- [x] Implementar registro público con nombre, correo válido, contraseña mínima de 8 caracteres y detección de correo duplicado.
- [x] Crear siempre usuarios asesor desde solicitudes públicas sin aceptar ni permitir asignaciones de rol administrador.
- [x] Implementar inicio de sesión con contraseñas hash y mensajes de credenciales inválidas en español.
- [x] Agregar sesión, cierre de sesión y controles de autenticación reutilizables en las APIs existentes.
- [x] Aplicar autorización por rol y propietario a prospectos y cotizaciones sin exponer datos protegidos.

## Test (acceptance criteria)
- [x] El registro rechaza datos inválidos y correos duplicados con mensajes en español y no puede crear o elevar usuarios a administrador.
- [x] Las credenciales válidas crean una sesión y las inválidas se rechazan sin filtrar detalles; las contraseñas no quedan almacenadas en texto plano.
- [x] Las solicitudes a APIs sin sesión o con permisos insuficientes reciben rechazo y nunca exponen registros protegidos.
- [x] Un asesor queda limitado a sus propios datos y el administrador puede consultar datos ajenos sin modificar ni dar de baja registros ajenos.

