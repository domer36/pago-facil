# Cotizador de financiamiento

Aplicación web en español para cotizar crédito simple, arrendamiento y meses sin
intereses (MSI). El usuario ingresa los datos del financiamiento y obtiene una
tabla de amortización; los cálculos y validaciones se realizan en el backend.
Incluye registro e inicio de sesión, persistencia de prospectos y cotizaciones,
descarga de documentos PDF y métricas para asesor y administrador.

## Desarrollo guiado por especificaciones (SDD)

El proyecto utiliza **Spec Driven Development (SDD)**: primero se documentan el
alcance y los requisitos en `specs/`, y luego se implementan mediante tareas
asociadas a esas especificaciones.

Las especificaciones vigentes son:

- [001 - Cotizador de financiamiento](specs/001-cotizador-de-financiamiento/spec.md)
- [002 - Descarga de cotizaciones en PDF](specs/002-descarga-de-cotizaciones-en-pdf/spec.md)
- [003 - Persistencia de cotizaciones y prospectos](specs/003-persistencia-de-cotizaciones-y-prospectos/spec.md)
- [004 - Rediseño de experiencia del cotizador](specs/004-rediseno-de-experiencia-del-cotizador/spec.md)
- [005 - Dashboard de métricas de solicitudes](specs/005-dashboard-de-metricas-de-solicitudes/spec.md)
- [006 - Autenticación y control de acceso por asesor](specs/006-autenticacion-y-control-de-acceso-por-asesor/spec.md)

## Tecnologías

- **Frontend:** Angular y TypeScript.
- **Backend:** microservicios NestJS y TypeScript.
- **Persistencia:** PostgreSQL y migraciones Flyway.
- **Servidor web:** Nginx, que sirve la interfaz y enruta las solicitudes de
  frontend hacia los microservicios.
- **Contenedores:** Docker y Docker Compose.

## Microservicios

- **Frontend:** aplicación Angular que presenta el cotizador, los formularios,
  el dashboard y las pantallas de autenticación.
- **quote-generator:** calcula y valida cotizaciones, genera la amortización y
  registra cotizaciones asociadas a prospectos.
- **customers:** administra el catálogo de prospectos y sus operaciones de
  búsqueda, alta, actualización y baja lógica.
- **pdf-generator:** convierte una cotización ya calculada en un documento PDF
  en español sin repetir los cálculos financieros.
- **dashboard:** consulta la persistencia y entrega métricas, prospectos
  frecuentes y solicitudes recientes.
- **auth:** gestiona registro, inicio y cierre de sesión y valida las sesiones
  compartidas por los servicios backend.
- **PostgreSQL:** almacena usuarios, sesiones, prospectos y cotizaciones.
- **Flyway:** aplica las migraciones versionadas y el aprovisionamiento inicial
  del administrador.

## Iniciar la aplicación

Requiere Docker y Docker Compose. Desde la raíz del repositorio, ejecuta:

```bash
docker compose up --build
```

La configuración de base de datos y del administrador se toma de las variables
de entorno. Puedes comenzar con [.env.template](.env.template), completar los
valores y guardar el resultado como `.env`. No publiques credenciales reales ni
hashes de contraseñas en el repositorio.

Abre [http://localhost:4200](http://localhost:4200) para usar la aplicación.
Docker Compose inicia PostgreSQL, las migraciones, los microservicios y el
frontend.

## Descargar una cotización en PDF

Después de generar una cotización válida, usa **Descargar cotización en PDF**.
El navegador descarga `cotizacion.pdf`, un documento en español, tamaño A4 y
con fecha de generación. Incluye los datos de entrada, el resumen financiero y
la tabla completa de amortización; en arrendamiento, muestra el pago residual
por separado.

La interfaz envía al servicio PDF la respuesta calculada de la cotización. El
servicio presenta esos valores sin recalcularlos ni modificarlos. Si falla la
descarga, la cotización permanece visible y puedes volver a intentarlo. El
archivo PDF no se presenta como descargado correctamente.

Detén y elimina los contenedores con:

```bash
docker compose down
```
