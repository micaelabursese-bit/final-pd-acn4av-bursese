import { api } from "../api.js";
import { obtenerPilotos, seleccionarPiloto } from "./selectorPiloto.js";
import { escapar } from "../utils.js";

const FOTO_ADMIN = "img/admin.png";

export async function renderPerfilAdmin(contenedor, sesion, navegar) {
  const [yo, pilotos, resumen] = await Promise.all([
    api("/auth/perfil"),
    obtenerPilotos(),
    api("/campeonato/resumen"),
  ]);
  const foto = yo.foto || FOTO_ADMIN;

  const [primero, ...resto] = yo.nombre.split(" ");
  const apellido = resto.join(" ");


  const filas = pilotos.length
    ? pilotos
        .map(
          (p) => `
        <li class="fila-piloto">
          <span class="clasif-nombre">${escapar(p.nombre)}<small>${escapar(p.categoria)} · ${escapar(p.competencia)}</small></span>
          <span class="pts">${p.posicion > 0 ? "#" + String(p.posicion).padStart(2, "0") + " · " : ""}${p.puntos} PTS</span>
          <button class="btn-borrar" data-piloto="${p.id}">Ver perfil</button>
        </li>`
        )
        .join("")
    : `<li class="vacio">Todavía no hay pilotos cargados.</li>`;

  contenedor.innerHTML = `
    <section class="pantalla">
      <div class="hero">
        <div class="hero-contenido">
          <p class="eyebrow">Dueño del equipo</p>
          <h1 class="hero-nombre">
            <span>${escapar(primero)}</span>
            <span class="apellido">${escapar(apellido)}</span>
          </h1>
          <p class="hero-equipo"><span class="punto"></span> Equipo Maggio Kart</p>
          <p class="hero-categoria">Administración del equipo · ProKart</p>
          <div class="hero-acciones">
            <button class="btn-principal" data-ir="usuarios">Gestionar usuarios →</button>
            <button class="btn-secundario" data-ir="pilotos">Ver pilotos</button>
          </div>
        </div>
        <div class="hero-visual">
          <img class="hero-foto equipo" src="${escapar(foto)}" alt="Equipo Maggio Kart" />
        </div>
      </div>

      <div class="kpis">
        <div class="kpi"><strong class="rojo">${resumen.pilotos}</strong><span>Pilotos</span></div>
        <div class="kpi"><strong>${resumen.usuarios}</strong><span>Usuarios</span></div>
        <div class="kpi"><strong>${resumen.sesiones}</strong><span>Sesiones de métricas</span></div>
        <div class="kpi"><strong>${resumen.experiencias}</strong><span>Experiencias</span></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3>Pilotos del equipo</h3>
          <ul class="lista-pilotos">${filas}</ul>
        </div>
        <div class="card">
          <h3>Accesos rápidos</h3>
          <div class="acciones-rapidas">
            <button class="btn-secundario" data-ir="usuarios">Gestión de usuarios</button>
            <button class="btn-secundario" data-ir="metricas">Métricas de un piloto</button>
            <button class="btn-secundario" data-ir="bitacora">Bitácora de un piloto</button>
          </div>
        </div>
      </div>
    </section>`;

  const imagen = contenedor.querySelector(".hero-foto");
  imagen.addEventListener("error", () => (imagen.hidden = true));

  contenedor
    .querySelectorAll("[data-ir]")
    .forEach((b) => b.addEventListener("click", () => navegar(b.dataset.ir)));

  contenedor.querySelectorAll("[data-piloto]").forEach((b) =>
    b.addEventListener("click", () => {
      seleccionarPiloto(Number(b.dataset.piloto));
      navegar("pilotos");
    })
  );
}