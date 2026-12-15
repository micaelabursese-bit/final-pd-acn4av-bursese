import { requerirSesion, logout } from "./auth.js";
import { renderNavbar } from "./componentes/navbar.js";
import { renderPerfil } from "./componentes/perfilPiloto.js";
import { renderPerfilAdmin } from "./componentes/perfilAdmin.js";
import { renderMetricas } from "./componentes/metricas.js";
import { renderBitacora } from "./componentes/bitacora.js";
import { renderUsuarios } from "./componentes/gestionUsuarios.js";
import { toast } from "./componentes/ui.js";
import { escapar } from "./utils.js";

// 1. Si no hay sesión, requerirSesion redirige al login y devuelve null
const sesion = requerirSesion();

// 2. Secciones disponibles. "roles" define quién puede verlas.
const secciones = {
  perfil: {
    titulo: "Mi perfil",
    roles: ["admin", "corredor"],
    // El admin ve el perfil del equipo; el corredor, su dashboard de piloto
    render: (c) =>
      sesion.rol === "admin"
        ? renderPerfilAdmin(c, sesion, navegar)
        : renderPerfil(c, sesion, navegar),
  },
  pilotos: {
    titulo: "Pilotos",
    roles: ["admin"],
    render: (c) => renderPerfil(c, sesion, navegar),
  },
  metricas: {
    titulo: "Métricas",
    roles: ["admin", "corredor"],
    render: (c) => renderMetricas(c, sesion, navegar),
  },
  bitacora: {
    titulo: "Bitácora",
    roles: ["admin", "corredor"],
    render: (c) => renderBitacora(c, sesion, navegar),
  },
  usuarios: {
    titulo: "Usuarios",
    roles: ["admin"],
    render: (c) => renderUsuarios(c, sesion),
  },
};

// Cada sección pide sus datos a la API, por eso navegar es asíncrono
async function navegar(clave) {
  const contenido = document.getElementById("contenido");
  if (!contenido) {
    console.error('Falta <main id="contenido"></main> en app.html');
    return;
  }

  const sec = secciones[clave];
  if (!sec || !sec.roles.includes(sesion.rol)) {
    contenido.innerHTML = "<p>No tenés permiso para ver esta sección.</p>";
    return;
  }

  document.querySelectorAll("#navbar button[data-seccion]").forEach((b) => {
    b.classList.toggle("activo", b.dataset.seccion === clave);
  });

  contenido.innerHTML = `<p class="vacio">Cargando…</p>`;
  try {
    await sec.render(contenido);
  } catch (error) {
    contenido.innerHTML = `
      <section class="pantalla">
        <p class="vacio">${escapar(error.message)}</p>
      </section>`;
  }
}

// Red de seguridad: cualquier error de la API que no se haya manejado se muestra como aviso
window.addEventListener("unhandledrejection", (e) => {
  toast(e.reason?.message || "Ocurrió un error inesperado.", "error");
});

if (sesion) {
  const nav = document.getElementById("navbar");
  if (nav) renderNavbar(nav, sesion, secciones, navegar, logout);
  else console.error('Falta <nav id="navbar"></nav> en app.html');
  navegar("perfil");
}