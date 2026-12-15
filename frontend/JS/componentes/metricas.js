import { api } from "../api.js";
import { obtenerPilotos, elegirPilotoId, renderSelector, conectarSelector } from "./selectorPiloto.js";
import { escapar, formatearFecha } from "../utils.js";
import { toast, confirmar, conBotonOcupado } from "./ui.js";

const promedio = (lista) => lista.reduce((suma, n) => suma + n, 0) / lista.length;

function grafico(valores, destacar, formato, descripcion) {
  const W = 640, H = 250;
  const P = { t: 18, r: 24, b: 36, l: 52 };
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  const rango = max - min || 1;
  const ancho = W - P.l - P.r;
  const alto = H - P.t - P.b;

  const x = (i) => P.l + (valores.length > 1 ? (i * ancho) / (valores.length - 1) : ancho / 2);
  const y = (v) => P.t + ((max - v) / rango) * alto;
  const puntos = valores.map((v, i) => [x(i), y(v)]);

  const linea = puntos.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  const base = (P.t + alto).toFixed(1);
  const area = `${linea} L${puntos[puntos.length - 1][0].toFixed(1)},${base} L${puntos[0][0].toFixed(1)},${base} Z`;

  const guias = [max, (max + min) / 2, min]
    .map(
      (v) => `
      <line class="g-eje" x1="${P.l}" x2="${W - P.r}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" />
      <text class="g-texto" x="${P.l - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${formato(v)}</text>`
    )
    .join("");

  const marcas = puntos
    .map(
      ([px, py], i) => `
      <circle class="g-punto ${i === destacar ? "mejor" : ""}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${i === destacar ? 6 : 4}">
        <title>Vuelta ${i + 1}: ${formato(valores[i])}</title>
      </circle>
      <text class="g-texto" x="${px.toFixed(1)}" y="${H - 12}" text-anchor="middle">V${i + 1}</text>`
    )
    .join("");

  return `
    <svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapar(descripcion)}">
      <defs>
        <linearGradient id="grad-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#e11d2e" stop-opacity="0.35" />
          <stop offset="1" stop-color="#e11d2e" stop-opacity="0" />
        </linearGradient>
      </defs>
      ${guias}
      <path d="${area}" fill="url(#grad-area)" />
      <path class="g-linea" d="${linea}" />
      ${marcas}
    </svg>`;
}


function leerNumeros(texto) {
  return texto
    .split(/[\s;]+/)
    .filter(Boolean)
    .map((n) => Number(n.replace(",", ".")));
}

export async function renderMetricas(contenedor, sesion, navegar, tab = "vueltas", mensaje = "") {
  const pilotos = await obtenerPilotos();
  const pilotoId = elegirPilotoId(sesion, pilotos);
  // La API devuelve las sesiones ordenadas de la más nueva a la más vieja
  const propias = pilotoId ? await api(`/pilotos/${pilotoId}/metricas`) : [];
  const ultima = propias[0];
  const esAdmin = sesion.rol === "admin";
  const hoy = new Date().toISOString().slice(0, 10);

  let cuerpo = `<p class="vacio">Todavía no hay métricas cargadas.</p>`;

  if (ultima && tab === "vueltas") {
    const v = ultima.vueltas;
    const prom = promedio(v);
    const mejor = Math.min(...v);
        const consistencia = 100 - ((Math.max(...v) - mejor) / prom) * 100;
    cuerpo = `
      <div class="kpis kpis-3">
        <div class="kpi"><strong>${prom.toFixed(2)}</strong><span>Tiempo promedio (s)</span></div>
        <div class="kpi"><strong class="rojo">${mejor.toFixed(2)}</strong><span>Mejor vuelta (s)</span></div>
        <div class="kpi"><strong class="azul">${Math.round(consistencia)}%</strong><span>Consistencia</span></div>
      </div>
      <div class="card">
        <h3>Tiempo por vuelta</h3>
        ${grafico(v, v.indexOf(mejor), (n) => n.toFixed(2), "Gráfico de tiempo por vuelta")}
      </div>`;
  }

  if (ultima && tab === "temperaturas") {
    const t = ultima.tempMotor;
    const maxima = Math.max(...t);
    cuerpo = `
      <div class="kpis kpis-3">
        <div class="kpi"><strong>${promedio(t).toFixed(1)}°</strong><span>Promedio motor</span></div>
        <div class="kpi"><strong class="azul">${Math.min(...t)}°</strong><span>Mínima</span></div>
        <div class="kpi"><strong class="rojo">${maxima}°</strong><span>Máxima</span></div>
      </div>
      <div class="card">
        <h3>Temperatura del motor por vuelta</h3>
        ${grafico(t, t.indexOf(maxima), (n) => Math.round(n) + "°", "Gráfico de temperatura del motor por vuelta")}
      </div>`;
  }

  const sesionTexto = ultima
    ? `Sesión del ${formatearFecha(ultima.fecha)} · ${escapar(ultima.circuito)}`
    : "Sin sesiones";

  contenedor.innerHTML = `
    <section class="pantalla">
      <div class="encabezado">
        <button class="btn-volver" data-ir="perfil">‹ Volver</button>
      </div>

      <div class="encabezado-pagina">
        <div>
          <p class="eyebrow">${sesionTexto}</p>
          <h1 class="titulo-pagina">Métricas</h1>
        </div>
        ${renderSelector(sesion, pilotos, pilotoId)}
      </div>

      <div class="tabs">
        <button class="tab ${tab === "vueltas" ? "activo" : ""}" data-tab="vueltas">Vueltas</button>
        <button class="tab ${tab === "temperaturas" ? "activo" : ""}" data-tab="temperaturas">Temperaturas</button>
      </div>

      ${cuerpo}

      ${esAdmin && pilotoId ? `
      <div class="grid-bitacora">
        <form id="form-metricas" class="card" novalidate>
          <h3>Cargar sesión</h3>

          <label for="m-fecha">Fecha</label>
          <input type="date" id="m-fecha" max="${hoy}" />
          <p class="error" data-error="fecha" hidden></p>

          <label for="m-circuito">Circuito</label>
          <input id="m-circuito" placeholder="Nombre del circuito" />
          <p class="error" data-error="circuito" hidden></p>

          <label for="m-vueltas">Tiempos por vuelta (segundos, separados por espacio)</label>
          <input id="m-vueltas" placeholder="50.87 48.78 48.50" />
          <p class="error" data-error="vueltas" hidden></p>

          <label for="m-temps">Temperatura del motor por vuelta (°C, separadas por espacio)</label>
          <input id="m-temps" placeholder="76 80 84" />
          <p class="error" data-error="temps" hidden></p>

          <button type="submit" class="btn-principal">Guardar sesión</button>
        </form>

        <div class="card">
          <h3>Sesiones cargadas</h3>
          ${propias.length ? propias.map((m) => `
            <article class="entrada">
              <div class="entrada-cabecera">
                <strong>${formatearFecha(m.fecha)} · ${escapar(m.circuito)}</strong>
                <button class="btn-borrar" data-borrar-sesion="${m.id}">Borrar</button>
              </div>
              <p>${m.vueltas.length} vueltas</p>
            </article>`).join("") : `<p class="vacio">Sin sesiones.</p>`}
        </div>
      </div>` : ""}
    </section>`;

  if (mensaje) toast(mensaje);

  const formM = contenedor.querySelector("#form-metricas");
  if (formM) {
    formM.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fecha = formM.querySelector("#m-fecha").value;
      const circuito = formM.querySelector("#m-circuito").value.trim();
      const vueltas = leerNumeros(formM.querySelector("#m-vueltas").value);
      const temps = leerNumeros(formM.querySelector("#m-temps").value);

      const errores = {};
      if (!fecha) errores.fecha = "Elegí la fecha.";
      else if (fecha > hoy) errores.fecha = "La fecha no puede ser futura.";
      if (!circuito) errores.circuito = "Ingresá el circuito.";
      if (vueltas.length < 2 || vueltas.some((n) => !(n > 0)))
        errores.vueltas = "Ingresá al menos 2 tiempos válidos (números mayores a 0).";
      if (temps.length !== vueltas.length || temps.some((n) => Number.isNaN(n)))
        errores.temps = "Ingresá una temperatura por cada vuelta.";

      formM.querySelectorAll("[data-error]").forEach((p) => {
        const msg = errores[p.dataset.error];
        p.textContent = msg || "";
        p.hidden = !msg;
      });
      if (Object.keys(errores).length) return;

      try {
        await conBotonOcupado(formM.querySelector('button[type="submit"]'), () =>
          api(`/pilotos/${pilotoId}/metricas`, {
            metodo: "POST",
            datos: { fecha, circuito, vueltas, tempMotor: temps },
          })
        );
        await renderMetricas(contenedor, sesion, navegar, tab, "Sesión guardada.");
      } catch (error) {
        toast(error.message, "error");
      }
    });
  }

  contenedor.querySelectorAll("[data-borrar-sesion]").forEach((b) =>
    b.addEventListener("click", async () => {
      const ok = await confirmar("Se va a borrar esta sesión de métricas.", {
        titulo: "Borrar sesión",
        textoOk: "Borrar",
      });
      if (!ok) return;
      try {
        await api(`/pilotos/${pilotoId}/metricas/${b.dataset.borrarSesion}`, { metodo: "DELETE" });
        await renderMetricas(contenedor, sesion, navegar, tab, "Sesión borrada.");
      } catch (error) {
        toast(error.message, "error");
      }
    })
  );

  contenedor
    .querySelectorAll("[data-ir]")
    .forEach((b) => b.addEventListener("click", () => navegar(b.dataset.ir)));
  contenedor
    .querySelectorAll("[data-tab]")
    .forEach((b) =>
      b.addEventListener("click", () => renderMetricas(contenedor, sesion, navegar, b.dataset.tab))
    );
  conectarSelector(() => renderMetricas(contenedor, sesion, navegar, tab));
}