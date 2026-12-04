# TalaPark · Demo CU-15 Registrar incidencia

Demo web sencilla (HTML, CSS y JavaScript, sin dependencias) del caso de uso **CU-15 Registrar incidencia**, que extiende a **CU-14 Consultar ticket con la matrícula**. Proyecto de Ingeniería del Software I · Grupo E3-L1.

## Cómo usarla
1. Introduce una matrícula (o pulsa una de ejemplo) y pulsa **Consultar**.
2. Si sale «Sin ticket válido», pulsa **Registrar incidencia**.
3. Revisa los datos precargados y pulsa **Confirmar incidencia**.

| Matrícula | Qué ocurre |
|---|---|
| 1234ABC | Ticket vigente: «En regla» (no se puede registrar incidencia) |
| 5678DEF | Ticket caducado: se registra y se avisa a 1 conductor |
| 9012GHI | No existe ticket y no está en ningún perfil: no se avisa (A1 · RN-08) |
| 3456JKL | No existe ticket: se registra y se avisa a 2 conductores |

En el panel **Simular escenarios** se pueden probar:
- **E1:** sin conexión con el servidor («Fallo de red»).
- **A2:** el conductor paga antes de que el inspector confirme (no se registra la incidencia).

El **Registro de actividad** muestra los métodos del diagrama de secuencia que se ejecutan (`ticketDelDia`, `tieneTicketVigente`, `crearPendiente`, `avisarIncidencia`…).

## Publicarla con GitHub Pages
1. Sube `index.html`, `style.css`, `app.js` y este `README.md` a la raíz del repositorio.
2. En GitHub: **Settings → Pages → Branch: main / (root) → Save**.
3. Al cabo de un minuto, la demo estará en `https://<usuario>.github.io/<repositorio>/`.

## Estructura del código (`app.js`)
Las clases usan los nombres del diagrama de clases del Sprint 4:
- **Entidades:** `Matricula` (`ticketDelDia`, `tieneTicketVigente`, `buscarConductores`), `Ticket` (`estaVigente`), `Tarifa` (`obtenerImporteSancion`) e `Incidencia` (`crearPendiente`, con estado PENDIENTE y fecha límite a 20 días, RN-07).
- **Servicio:** `Notificador` (`avisarIncidencia`).
- **Control:** `Inspeccion` (`consultarTicket`, `solicitarRegistro`).
- **Interfaz:** la parte final del archivo, que gestiona los botones y las pantallas.

Los datos son simulados y se guardan solo en memoria: al recargar la página se reinician.
