export function renderNavbar(nav, sesion, secciones, navegar, logout) {
  nav.innerHTML = "";

  const marca = document.createElement("div");
  marca.className = "marca";

  const nombre = document.createElement("strong");
  nombre.innerHTML = "MAGGIO <span>KART</span>";
  marca.append(nombre);

  const links = document.createElement("div");
  links.className = "links";
  Object.entries(secciones).forEach(([clave, sec]) => {
    if (!sec.roles.includes(sesion.rol)) return;
    const btn = document.createElement("button");
    btn.textContent = sec.titulo;
    btn.dataset.seccion = clave;
    btn.addEventListener("click", () => navegar(clave));
    links.appendChild(btn);
  });

  const usuario = document.createElement("span");
  usuario.className = "usuario";
  usuario.textContent = `${sesion.nombre} · ${sesion.rol}`;

  const salir = document.createElement("button");
  salir.className = "btn-salir";
  salir.textContent = "Cerrar sesión";
  salir.addEventListener("click", logout);

  nav.append(marca, links, usuario, salir);
}