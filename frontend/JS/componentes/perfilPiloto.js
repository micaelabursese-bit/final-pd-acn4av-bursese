import { api } from "../api.js";
import {
  obtenerPilotos,
  elegirPilotoId,
  renderSelector,
  conectarSelector,
} from "./selectorPiloto.js";
import { escapar, formatearFecha } from "../utils.js";

function diasHasta(iso) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const [a, m, d] = iso.split("-").map(Number);
  return Math.round((new Date(a, m - 1, d) - hoy) / 86400000);
}

function textoCuenta(dias) {
  if (dias > 1) return `Faltan ${dias} días`;
  if (dias === 1) return "Es mañana";
  if (dias === 0) return "¡Es hoy!";
  return "Fecha finalizada";
}

export async function renderPerfil(contenedor, sesion, navegar) {
  const pilotos = await obtenerPilotos();
  const pilotoId = elegirPilotoId(sesion, pilotos);
  const piloto = pilotos.find((p) => p.id === pilotoId);

  if (!piloto) {
    contenedor.innerHTML = `<section class="pantalla"><p class="vacio">No hay un piloto asignado a este usuario.</p></section>`;
    return;
  }

  const [primerNombre, ...resto] = piloto.nombre.split(" ");
  const apellido = resto.join(" ");

  const { carrerasTotales, carrerasCorridas } = piloto.temporada;
  const segmentos = Array.from(
    { length: carrerasTotales },
    (_, i) => `<span class="segmento ${i < carrerasCorridas ? "lleno" : ""}"></span>`
  ).join("");

  // Los datos del campeonato y la bitácora vienen de la API
  const [carrera, clasificacion, bitacora] = await Promise.all([
    api("/campeonato/proxima-carrera").catch(() => null),
    api("/campeonato/clasificacion"),
    api(`/pilotos/${pilotoId}/bitacora`),
  ]);
  const dias = carrera ? diasHasta(carrera.fecha) : null;

  const filas = clasificacion
    .map(
      (c, i) => `
      <li class="fila-clasif ${c.nombre === piloto.nombre ? "propio" : ""}">
        <span class="pos">${i + 1}</span>
        <span class="clasif-nombre">${escapar(c.nombre)}<small>${escapar(c.equipo)}</small></span>
        <span class="pts">${c.puntos} PTS</span>
      </li>`
    )
    .join("");

  const ultima = bitacora[0]; // la API las devuelve de la más nueva a la más vieja
  const textoUltima = ultima
    ? ultima.comentario.length > 150
      ? ultima.comentario.slice(0, 150) + "…"
      : ultima.comentario
    : "";

  contenedor.innerHTML = `
    <section class="pantalla">
      ${renderSelector(sesion, pilotos, pilotoId)}

      <div class="hero">
        <div class="hero-contenido">
          <p class="eyebrow">Piloto destacado</p>
          <h1 class="hero-nombre">
            <span>${escapar(primerNombre)}</span>
            <span class="apellido">${escapar(apellido)}</span>
          </h1>
          <p class="hero-equipo"><span class="punto"></span> Equipo ${escapar(piloto.equipo)}</p>
          <p class="hero-categoria">${escapar(piloto.categoria)} · ${escapar(piloto.competencia)}</p>
          <div class="hero-acciones">
            <button class="btn-principal" data-ir="metricas">Ver métricas →</button>
            <button class="btn-secundario" data-ir="bitacora">Experiencia / Sensaciones</button>
          </div>
        </div>
        <div class="hero-visual">
          ${piloto.posicion > 0 ? `<span class="hero-numero">${String(piloto.posicion).padStart(2, "0")}</span>` : ""}
          ${piloto.foto ? `<img class="hero-foto" src="${escapar(piloto.foto)}" alt="${escapar(piloto.nombre)}" />` : ""}
        </div>
      </div>

      <div class="kpis">
        <div class="kpi"><strong class="rojo">#${String(piloto.posicion).padStart(2, "0")}</strong><span>Posición</span></div>
        <div class="kpi"><strong>${piloto.puntos}</strong><span>Puntos</span></div>
        <div class="kpi"><strong>${piloto.podios}</strong><span>Podios</span></div>
        <div class="kpi">
          <strong>${carrerasCorridas}/${carrerasTotales}</strong><span>Carreras</span>
          <div class="segmentos">${segmentos}</div>
        </div>
      </div>

      <div class="grid-3">
        <div class="card">
          <h3>Próxima carrera</h3>
          ${
            carrera
              ? `<p class="carrera-nombre">${escapar(carrera.nombre)}</p>
                 <p class="nota">${escapar(carrera.circuito)}</p>
                 <p class="carrera-fecha">${formatearFecha(carrera.fecha)}</p>
                 <p class="cuenta">${textoCuenta(dias)}</p>`
              : `<p class="vacio">No hay carreras cargadas.</p>`
          }
        </div>

        <div class="card">
          <h3>Clasificación</h3>
          <ol class="clasificacion">${filas}</ol>
        </div>

        <div class="card">
          <h3>Última experiencia</h3>
          ${
            ultima
              ? `<p class="nota">${formatearFecha(ultima.fecha)} · ${escapar(ultima.tipoSesion)}</p>
                 <p class="cita">“${escapar(textoUltima)}”</p>`
              : `<p class="vacio">Todavía no cargaste experiencias.</p>`
          }
          <button class="enlace" data-ir="bitacora">Ver bitácora →</button>
        </div>
      </div>
    </section>`;

  const foto = contenedor.querySelector(".hero-foto");
  if (foto) foto.addEventListener("error", () => (foto.hidden = true));

  contenedor
    .querySelectorAll("[data-ir]")
    .forEach((b) => b.addEventListener("click", () => navegar(b.dataset.ir)));
  conectarSelector(() => renderPerfil(contenedor, sesion, navegar));
}