# TalaPark · Demo CU-15 Registrar incidencia

Demo web sencilla (HTML, CSS y JavaScript, sin dependencias) del caso de uso **CU-15 Registrar incidencia**, que extiende a **CU-14 Consultar ticket con la matrícula**. Proyecto de Ingeniería del Software I · Grupo E3-L1.

## Cómo usarla
1. Introduce una matrícula (o pulsa una de ejemplo) y pulsa **Consultar** (CU-14).
2. Si sale «Sin ticket válido», se activa el apartado **Registrar incidencia** (CU-15) con la matrícula y el inspector ya rellenos y el motivo precargado. Revisa el motivo (*Ticket caducado* o *No existe ticket*) y pulsa **Registrar incidencia**.
3. Revisa los datos de la incidencia y pulsa **Confirmar incidencia**.

Si la matrícula tiene ticket vigente, el apartado queda bloqueado. Si se elige un motivo que no corresponde a la consulta, la demo lo indica y no deja continuar (RF-13).

| Matrícula | Qué ocurre |
|---|---|
| 1234ABC | Ticket vigente: «En regla» (no se puede registrar incidencia) |
| 5678DEF | Ticket caducado: se registra y se avisa a 1 conductor |
| 9012GHI | No existe ticket y no está en ningún perfil: no se avisa (A1 · RN-08) |
| 3456JKL | No existe ticket: se registra y se avisa a 2 conductores |

En el panel **Simular escenarios** se pueden probar:
- **E1:** sin conexión con el servidor («Fallo de red»).
- **A2:** el conductor paga antes de que el inspector confirme (no se registra la incidencia).

El **Registro de actividad** muestra, con su número de mensaje, los métodos de los diagramas de secuencia DS-03 (CU-14) y DS-04 (CU-15) que se ejecutan (`introducirMatricula`, `consultarTicket`, `registrarIncidencia`, `confirmarIncidencia`, `solicitarRegistro`, `tieneTicketVigente`, `obtenerImporteSancion`, `crearPendiente`, `buscarConductores`, `avisarIncidencia`…).

## Reglas de negocio que aplica
- **RF-13:** la incidencia se asocia a la matrícula (no al ticket), con motivo, fecha y hora, inspector, importe de la sanción vigente y fecha límite.
- **RN-07:** fecha límite a 20 días naturales; el aviso indica la reducción del 50 % si se paga en la app dentro de ese plazo.
- **RN-08:** si la matrícula no está en ningún perfil, no se avisa a nadie y se tramita por la vía ordinaria del Ayuntamiento.
- **RF-20:** el aviso al conductor (correo y push) incluye matrícula, importe, fecha límite y enlace de pago.
- **RNF-11:** cada consulta de matrícula se guarda en `RegistroAuditoria`.

La sanción de 60 € es un valor de ejemplo (en el sistema la fija el Ayuntamiento, RF-14).

## Publicarla con GitHub Pages
1. Sube `index.html`, `style.css`, `app.js` y este `README.md` a la raíz del repositorio.
2. En GitHub: **Settings → Pages → Branch: main / (root) → Save**.
3. Al cabo de un minuto, la demo estará en `https://<usuario>.github.io/<repositorio>/`.

## Estructura del código (`app.js`)
Las clases usan los nombres del diagrama de clases del Sprint 4:
- **Enumeraciones:** `MotivoIncidencia`, `EstadoIncidencia`, `EstadoTicket`.
- **Usuarios:** `Usuario`, `Conductor` e `Inspector` (`introducirMatricula`, `registrarIncidencia`, `confirmarIncidencia`).
- **Entidades:** `Matricula` (`ticketDelDia`, `tieneTicketVigente`, `buscarConductores`), `Ticket` (`estaVigente`), `Tarifa` (`obtenerImporteSancion`), `Incidencia` (`crearPendiente`) y `RegistroAuditoria` (`registrar`), con los atributos del diagrama de clases.
- **Servicio:** `Notificador` (`avisarIncidencia`).
- **Coordinación:** `Inspeccion` (`consultarTicket`, `solicitarRegistro`).
- **Interfaz:** la parte final del archivo, que gestiona los botones y las pantallas.

Los datos son simulados y se guardan solo en memoria: al recargar la página se reinician.
