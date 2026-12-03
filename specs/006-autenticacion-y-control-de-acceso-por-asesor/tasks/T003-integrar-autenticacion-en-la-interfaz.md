Type: task
ID: T003
Name: Integrar autenticación en la interfaz
Spec: 006-autenticacion-y-control-de-acceso-por-asesor
Status: Completed
Date: 2026-12-01 18:55
Branch: task/006-t003-integrar-autenticacion-en-la-interfaz
Depends on: T002
Covers: R5, R6

## Description
Esta tarea crea las pantallas de inicio de sesión y registro y protege toda la navegación existente. La sesión del navegador debe ser de corta duración para terminar al cerrarlo y debe ofrecer una acción visible de cierre de sesión.

La interfaz presenta la experiencia en español y permite navegar entre inicio de sesión y registro sin exponer secciones protegidas a visitantes.

## To do
- [x] Crear formularios Angular de inicio de sesión y registro con validación y mensajes recibidos del backend.
- [x] Agregar navegación recíproca entre las pantallas de inicio de sesión y registro.
- [x] Configurar guards o equivalentes para redirigir toda sección protegida a inicio de sesión cuando no exista sesión.
- [x] Mantener la sesión activa solo durante la duración del navegador y agregar una acción visible para cerrarla explícitamente.

## Test (acceptance criteria)
- [ ] Un visitante que abre cualquier sección protegida recibe la pantalla de inicio de sesión; desde ella puede ir al registro y volver.
- [x] El formulario muestra errores comprensibles en español para datos inválidos y credenciales incorrectas.
- [ ] Después de cerrar sesión, las rutas protegidas dejan de ser accesibles hasta iniciar sesión nuevamente.
- [ ] Al cerrar el navegador, la sesión ya no permanece activa.

