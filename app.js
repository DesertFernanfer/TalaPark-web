// TalaPark · Demo CU-15 Registrar incidencia (extiende CU-14 Consultar ticket)
// Las clases siguen los nombres y métodos del diagrama de clases del Sprint 4.

// ----------------------------------------------------------------- Entidades
class Ticket {
  constructor(horaFin) { this.horaFin = horaFin; }
  estaVigente() { return new Date() < this.horaFin; }
}

class Matricula {
  constructor(numero, ticket, conductores) {
    this.numero = numero;
    this.ticket = ticket;            // ticket del día (o null)
    this.conductores = conductores;  // conductores que la tienen guardada
  }
  ticketDelDia() { return this.ticket; }
  tieneTicketVigente() { return !!this.ticket && this.ticket.estaVigente(); }
  buscarConductores() { return this.conductores; }
}

class Tarifa {
  constructor(importeSancion) { this.importeSancion = importeSancion; }
  obtenerImporteSancion() { return this.importeSancion; }
}

class Incidencia {
  static crearPendiente(m, motivo, inspector, importe) {
    const inc = new Incidencia();
    inc.idIncidencia = "INC-" + String(incidencias.length + 1).padStart(4, "0");
    inc.matricula = m.numero;
    inc.motivo = motivo;
    inc.inspector = inspector;
    inc.importe = importe;
    inc.fechaHora = new Date();
    inc.fechaLimite = new Date(Date.now() + 20 * 24 * 3600 * 1000); // RN-07
    inc.estado = "PENDIENTE";
    return inc;
  }
}

class Notificador {
  avisarIncidencia(inc, conductores) {
    conductores.forEach(c => log(`Notificador → correo y push a <b>${c}</b> (RF-20)`));
  }
}

// ------------------------------------------------------- Datos de ejemplo
const minutos = n => new Date(Date.now() + n * 60000);
const bd = {
  "1234ABC": new Matricula("1234ABC", new Ticket(minutos(45)), ["Ana López"]),        // en regla
  "5678DEF": new Matricula("5678DEF", new Ticket(minutos(-30)), ["Luis Pérez"]),      // caducado (A1 de CU-14)
  "9012GHI": new Matricula("9012GHI", null, []),                                      // no existe ticket, sin perfil (A1 RN-08)
  "3456JKL": new Matricula("3456JKL", null, ["Marta Gil", "Jorge Gil"]),               // no existe ticket, 2 conductores
};
const tarifa = new Tarifa(60.0);
const notificador = new Notificador();
const incidencias = [];
const INSPECTOR = "INS-007";

// ------------------------------------------------- Control: Inspeccion
class Inspeccion {
  consultarTicket(m) {
    const t = m.ticketDelDia();
    log(`inspección → m.ticketDelDia() = <b>${t ? "ticket" : "ninguno"}</b>`);
    let resultado;
    if (!t) resultado = "NO_EXISTE_TICKET";
    else resultado = t.estaVigente() ? "EN_REGLA" : "TICKET_CADUCADO";
    log(`RegistroAuditoria.registrar(${INSPECTOR}, "consulta de matrícula", ${resultado}) (RNF-11)`);
    return resultado;
  }

  solicitarRegistro(m, motivo) {
    if (m.tieneTicketVigente()) {
      log(`m.tieneTicketVigente() = <b>verdadero</b> → no procede (A2)`);
      return { tipo: "A2" };
    }
    const importe = tarifa.obtenerImporteSancion();
    const inc = Incidencia.crearPendiente(m, motivo, INSPECTOR, importe);
    incidencias.push(inc);
    log(`Incidencia.crearPendiente(...) → <b>${inc.idIncidencia}</b> PENDIENTE`);
    const conductores = m.buscarConductores();
    if (conductores.length) notificador.avisarIncidencia(inc, conductores);
    else log(`Sin conductores → vía ordinaria del Ayuntamiento (A1 · RN-08)`);
    return { tipo: "OK", inc, avisados: conductores };
  }
}
const inspeccion = new Inspeccion();

// --------------------------------------------------- Interfaz del inspector
const $ = id => document.getElementById(id);
const fmt = d => d.toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" });
const motivoTexto = { TICKET_CADUCADO: "Ticket caducado", NO_EXISTE_TICKET: "No existe ticket" };
let actual = null; // { m, motivo }

function log(html) {
  const li = document.createElement("li");
  li.innerHTML = `${new Date().toLocaleTimeString("es-ES")} · ${html}`;
  $("log").prepend(li);
}

function mostrar(paso) {
  ["step-consulta", "step-precarga", "step-final"].forEach(id => $(id).classList.toggle("hidden", id !== paso));
}

function sinConexion(dondeMostrar) {
  if (!$("sim-red").checked) return false;
  log(`<b>Fallo de red</b> (E1)`);
  dondeMostrar.innerHTML = `<div class="result err"><h3>Fallo de red</h3><p>No hay conexión con el servidor. Inténtalo de nuevo.</p></div>`;
  dondeMostrar.classList.remove("hidden");
  return true;
}

// CU-14: introducirMatricula(m) → consultarTicket(m)
$("form-consulta").addEventListener("submit", e => {
  e.preventDefault();
  const numero = $("input-matricula").value.trim().toUpperCase();
  const res = $("resultado");
  log(`Inspector → introducirMatricula(<b>${numero}</b>)`);
  if (sinConexion(res)) return;

  const m = bd[numero] || new Matricula(numero, null, []);
  const r = inspeccion.consultarTicket(m);
  res.classList.remove("hidden");

  if (r === "EN_REGLA") {
    res.innerHTML = `<div class="result ok"><h3>En regla</h3><p>${numero} tiene un ticket vigente hasta las ${m.ticket.horaFin.toLocaleTimeString("es-ES", { timeStyle: "short" })}.</p></div>`;
    actual = null;
    return;
  }
  actual = { m, motivo: r };
  res.innerHTML = `
    <div class="result warn">
      <h3>Sin ticket válido: ${motivoTexto[r].toLowerCase()}</h3>
      <p>Puedes registrar una incidencia sobre esta matrícula.</p>
      <button class="btn danger" id="btn-registrar">Registrar incidencia</button>
    </div>`;
  $("btn-registrar").addEventListener("click", registrarIncidencia);
});

// CU-15 paso 1-2: registrarIncidencia(m, motivo) → incidencia precargada
function registrarIncidencia() {
  log(`Inspector → registrarIncidencia(${actual.m.numero}, ${actual.motivo})`);
  $("pre-matricula").textContent = actual.m.numero;
  $("pre-motivo").textContent = motivoTexto[actual.motivo];
  $("pre-fecha").textContent = fmt(new Date());
  $("pre-inspector").textContent = INSPECTOR;
  mostrar("step-precarga");
}

// CU-15 paso 3-7: confirmarIncidencia() → solicitarRegistro(m, motivo)
$("btn-confirmar").addEventListener("click", () => {
  log(`Inspector → confirmarIncidencia()`);
  const final = $("final");
  mostrar("step-final");
  if (sinConexion(final)) return;

  if ($("sim-paga").checked) {   // simula que el conductor paga mientras tanto
    actual.m.ticket = new Ticket(minutos(60));
  }
  const r = inspeccion.solicitarRegistro(actual.m, actual.motivo);

  if (r.tipo === "A2") {
    final.innerHTML = `<div class="result ok"><h3>No se registra</h3><p>El conductor ya ha regularizado su situación.</p></div>`;
    return;
  }
  const inc = r.inc;
  const aviso = r.avisados.length
    ? `Se ha avisado por correo y push a ${r.avisados.join(" y ")}.`
    : `La matrícula no está en ningún perfil: se tramita por la vía ordinaria del Ayuntamiento.`;
  final.innerHTML = `
    <div class="result ok">
      <h3>Incidencia registrada · ${inc.idIncidencia}</h3>
      <p>${inc.matricula} · ${motivoTexto[inc.motivo]} · ${inc.importe.toLocaleString("es-ES", { style: "currency", currency: "EUR" })} · fecha límite ${inc.fechaLimite.toLocaleDateString("es-ES")}</p>
      <p>${aviso}</p>
    </div>`;
  pintarLista();
});

$("btn-cancelar").addEventListener("click", () => mostrar("step-consulta"));
$("btn-nueva").addEventListener("click", () => {
  $("input-matricula").value = "";
  $("resultado").classList.add("hidden");
  mostrar("step-consulta");
  $("input-matricula").focus();
});
document.querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => {
  $("input-matricula").value = b.dataset.m;
  $("form-consulta").requestSubmit();
}));

function pintarLista() {
  $("lista").innerHTML = incidencias.slice().reverse().map(i =>
    `<li><span class="badge">${i.estado}</span><b>${i.matricula}</b> · ${motivoTexto[i.motivo]}<br>
     <span class="muted">${i.idIncidencia} · ${fmt(i.fechaHora)}</span></li>`).join("");
}

log("Sesión iniciada · inspector " + INSPECTOR);
