Name: 006 Autenticación y Control de Acceso por Asesor
Status: Approved
Date: 2026-12-01 18:50

## Description
Esta especificación incorpora registro e inicio de sesión con correo electrónico y contraseña, y protege las secciones existentes para que solo sean accesibles con una sesión. Los prospectos, las cotizaciones y el dashboard se segmentan por propietario: los asesores consultan sus propios datos y el administrador puede consultar los datos de todos. Los registros existentes sin propietario se asignarán al administrador mediante una migración.

## Goals
- Permitir registrar asesores e iniciar y cerrar sesión.
- Proteger tanto la interfaz como las API mediante autenticación y autorización por rol y propietario.
- Asegurar que prospectos, cotizaciones y métricas respeten el alcance de datos de cada usuario.
- Mantener disponibles los datos actuales asignándolos al administrador.

## Out of scope
- Inicio de sesión con Google u otros proveedores externos.
- Verificación de correo electrónico y recuperación de contraseña.
- Interfaz para administrar cuentas de asesores.
- Modificación o baja por el administrador de registros que pertenecen a otros usuarios.

## Requirements
- R1: El registro debe solicitar nombre, correo electrónico y contraseña; el correo debe tener formato válido y no estar registrado, y la contraseña debe tener al menos 8 caracteres.
- R2: Todo registro público debe crear un usuario con rol asesor. La solicitud pública no debe poder asignar ni elevar el rol.
- R3: Debe existir un solo usuario administrador, provisionado mediante configuración o semilla de despliegue. Sus credenciales no deben incluirse en archivos versionados.
- R4: El inicio de sesión debe usar correo electrónico y contraseña. Las contraseñas deben almacenarse usando un mecanismo de hash seguro, nunca en texto plano; las credenciales inválidas deben producir un error comprensible en español.
- R5: Una sesión debe terminar al cerrar el navegador y debe existir una acción visible para cerrarla explícitamente.
- R6: Toda sección existente debe requerir una sesión. Sin sesión, la aplicación debe presentar la pantalla de inicio de sesión; desde ella se debe poder ir al registro y desde el registro al inicio de sesión.
- R7: La autenticación y autorización deben verificarse en las API backend además de proteger la navegación del frontend. Las solicitudes sin sesión o con permisos insuficientes deben rechazarse sin exponer datos protegidos.
- R8: Cada prospecto creado debe pertenecer al usuario autenticado. Un asesor solo debe poder consultar y seleccionar sus propios prospectos; el administrador puede consultar y seleccionar prospectos de cualquier usuario.
- R9: Cada cotización guardada debe pertenecer al usuario autenticado que la guarda, incluso cuando la guarda el administrador. Un asesor solo debe poder consultar sus cotizaciones; el administrador puede consultar las cotizaciones de todos.
- R10: El administrador puede consultar registros ajenos, pero no modificarlos ni darlos de baja. Las operaciones existentes sobre datos propios deben conservar su comportamiento permitido.
- R11: Las métricas, prospectos frecuentes y solicitudes recientes del dashboard deben limitarse a los datos del usuario autenticado cuando sea asesor y abarcar los datos de todos los usuarios cuando sea administrador.
- R12: Una migración versionada debe asignar al administrador como propietario de todos los prospectos y cotizaciones históricos sin propietario, conservando el resto de sus datos.

## Acceptance criteria
- [ ] Una persona puede registrarse con nombre, correo y contraseña de al menos 8 caracteres; los datos inválidos y el correo duplicado se rechazan con mensajes en español.
- [ ] Un usuario registrado puede iniciar sesión con su correo y contraseña, navegar las secciones existentes y cerrar sesión; al cerrar el navegador la sesión ya no está activa.
- [ ] Desde el inicio de sesión se puede abrir el registro y desde el registro se puede volver al inicio de sesión.
- [ ] Un visitante sin sesión que abre cualquier sección protegida recibe la pantalla de inicio de sesión, y las API también rechazan solicitudes no autenticadas.
- [ ] El registro público siempre crea asesores y no permite obtener el rol administrador; existe un solo administrador provisionado sin credenciales versionadas.
- [ ] Un asesor no puede consultar ni seleccionar prospectos de otro usuario, ni consultar cotizaciones ajenas, incluso invocando directamente las API.
- [ ] Una cotización guardada pertenece al usuario autenticado que la creó. El administrador puede seleccionar cualquier prospecto, consultar todos los prospectos y cotizaciones, pero no modificar ni dar de baja datos ajenos.
- [ ] Los paneles y listados del dashboard de un asesor contienen únicamente sus datos; los del administrador contienen datos de todos los usuarios.
- [ ] Después de aplicar la migración, todos los prospectos y cotizaciones históricos tienen como propietario al administrador y conservan sus datos existentes.

## Technical notes
Conservar Angular, NestJS, PostgreSQL, Flyway y Docker Compose. Las reglas de autorización deben aplicarse en los servicios backend; el frontend no es la autoridad para restringir datos. La sesión debe expirar al cerrar el navegador. El aprovisionamiento del administrador debe recibir su configuración desde el entorno de despliegue, sin guardar credenciales en el repositorio. La migración de propietarios debe ser compatible con las tablas compartidas por los servicios que administran prospectos y cotizaciones.

## Open questions
- None

## Proposed tasks
- T001 - Preparar usuarios, roles y propiedad de datos: Definir el esquema de usuarios y relaciones, aprovisionar el administrador y migrar prospectos y cotizaciones existentes.
- T002 - Implementar autenticación y autorización backend: Agregar registro, inicio/cierre de sesión y controles de acceso por rol y propietario en las API.
- T003 - Integrar autenticación en la interfaz: Crear pantallas de inicio de sesión y registro, proteger las rutas y ofrecer cierre de sesión.
- T004 - Segmentar prospectos, cotizaciones y dashboard: Aplicar los alcances de consulta y selección por propietario y rol.
- T005 - Validar la integración de acceso: Probar registro, sesión, permisos, migración y aislamiento de métricas en el entorno integrado.
