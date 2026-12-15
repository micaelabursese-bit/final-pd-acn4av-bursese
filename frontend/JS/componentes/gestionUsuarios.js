import { api } from "../api.js";
import { obtenerPilotos } from "./selectorPiloto.js";
import { escapar } from "../utils.js";
import { toast, confirmar, conBotonOcupado } from "./ui.js";

export async function renderUsuarios(contenedor, sesion, editandoId = null, mensaje = "") {
  const [usuarios, pilotos] = await Promise.all([api("/usuarios"), obtenerPilotos()]);
  const editando = usuarios.find((u) => u.id === editandoId) || null;
  const esYo = !!editando && editando.id === sesion.id;
  const rolActual = editando ? editando.rol : "corredor";

  const filas = usuarios
    .map((u) => {
      const piloto = pilotos.find((p) => p.id === u.pilotoId);
      return `
      <tr>
        <td>${escapar(u.nombre)}</td>
        <td>${escapar(u.usuario)}</td>
        <td>${escapar(u.rol)}</td>
        <td>${piloto ? escapar(piloto.nombre) : "—"}</td>
        <td class="acciones-fila">
          <button class="btn-borrar" data-editar="${u.id}">Editar</button>
          <button class="btn-borrar" data-borrar="${u.id}">Borrar</button>
        </td>
      </tr>`;
    })
    .join("");

  const opcionesPiloto =
    pilotos
      .map(
        (p) =>
          `<option value="${p.id}" ${editando?.pilotoId === p.id ? "selected" : ""}>${escapar(p.nombre)}</option>`
      )
      .join("") + `<option value="nuevo">+ Crear piloto nuevo con este nombre</option>`;

  contenedor.innerHTML = `
    <section class="pantalla ancha">
      <h2>Gestión de usuarios</h2>

      <div class="tabla-scroll">
        <table class="tabla">
          <thead>
            <tr><th>Nombre</th><th>Usuario</th><th>Rol</th><th>Piloto</th><th></th></tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </div>

      <form id="form-usuario" novalidate>
        <h3 class="subtitulo">${editando ? "EDITAR USUARIO" : "NUEVO USUARIO"}</h3>

        <label for="u-nombre">Nombre</label>
        <input id="u-nombre" name="nombre" value="${editando ? escapar(editando.nombre) : ""}" />
        <p class="error" data-error="nombre" hidden></p>

        <label for="u-usuario">Usuario</label>
        <input id="u-usuario" name="usuario" autocomplete="off" value="${editando ? escapar(editando.usuario) : ""}" />
        <p class="error" data-error="usuario" hidden></p>

        <label for="u-password">${editando ? "Contraseña (vacía = no cambiar)" : "Contraseña"}</label>
        <input id="u-password" name="password" type="password" autocomplete="new-password" />
        <p class="error" data-error="password" hidden></p>

        <label for="u-rol">Rol</label>
        <select id="u-rol" name="rol" ${esYo ? "disabled" : ""}>
          <option value="corredor" ${rolActual === "corredor" ? "selected" : ""}>Corredor</option>
          <option value="admin" ${rolActual === "admin" ? "selected" : ""}>Admin</option>
        </select>
        ${esYo ? `<p class="nota">No podés cambiar tu propio rol.</p>` : ""}

        <div id="bloque-piloto" ${rolActual === "corredor" ? "" : "hidden"}>
          <label for="u-piloto">Piloto asociado</label>
          <select id="u-piloto" name="piloto">${opcionesPiloto}</select>
        </div>

        <button type="submit" class="btn-principal">${editando ? "Guardar cambios" : "Crear usuario"}</button>
        ${editando ? `<button type="button" class="btn-secundario" id="cancelar-edicion">Cancelar</button>` : ""}
      </form>
    </section>`;

  if (mensaje) toast(mensaje);

  const form = contenedor.querySelector("#form-usuario");
  const rolSelect = form.elements.rol;

  // El piloto asociado solo aplica a los corredores
  rolSelect.addEventListener("change", () => {
    contenedor.querySelector("#bloque-piloto").hidden = rolSelect.value !== "corredor";
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nombre = form.elements.nombre.value.trim();
    const usuario = form.elements.usuario.value.trim();
    const password = form.elements.password.value;
    const rol = esYo ? editando.rol : rolSelect.value;

    const errores = {};
    if (!nombre) errores.nombre = "Ingresá el nombre.";
    if (usuario.length < 3 || /\s/.test(usuario))
      errores.usuario = "Mínimo 3 caracteres y sin espacios.";
    else if (usuarios.some((u) => u.usuario.toLowerCase() === usuario.toLowerCase() && u.id !== editandoId))
      errores.usuario = "Ese usuario ya existe.";
    if (!editando && password.length < 6)
      errores.password = "La contraseña debe tener al menos 6 caracteres.";
    else if (editando && password && password.length < 6)
      errores.password = "La contraseña debe tener al menos 6 caracteres.";

    form.querySelectorAll("[data-error]").forEach((p) => {
      const msg = errores[p.dataset.error];
      p.textContent = msg || "";
      p.hidden = !msg;
    });
    if (Object.keys(errores).length) return;

    const boton = form.querySelector('button[type="submit"]');
    let pilotoNuevoId = null;
    try {
      await conBotonOcupado(boton, async () => {
        // Piloto asociado (solo corredores). Si se elige "crear", primero se crea el piloto.
        let pilotoId = null;
        if (rol === "corredor") {
          const sel = form.elements.piloto.value;
          if (sel === "nuevo") {
            const nuevo = await api("/pilotos", { metodo: "POST", datos: { nombre } });
            pilotoNuevoId = nuevo.id;
            pilotoId = nuevo.id;
          } else {
            pilotoId = Number(sel);
          }
        }

        const datos = { nombre, usuario, rol, pilotoId };
        if (password) datos.password = password;

        if (editando) {
          await api(`/usuarios/${editandoId}`, { metodo: "PUT", datos });
        } else {
          await api("/usuarios", { metodo: "POST", datos });
        }
      });
    } catch (error) {
      // Si falló el usuario, se borra el piloto recién creado para no dejarlo suelto
      if (pilotoNuevoId) {
        await api(`/pilotos/${pilotoNuevoId}`, { metodo: "DELETE" }).catch(() => {});
      }
      toast(error.message, "error");
      return;
    }

    const aviso = esYo
      ? "Cambios guardados. Se verán en tu sesión al volver a iniciarla."
      : editando
      ? "Usuario actualizado."
      : "Usuario creado.";
    await renderUsuarios(contenedor, sesion, null, aviso);
  });

  contenedor.querySelectorAll("[data-editar]").forEach((b) =>
    b.addEventListener("click", () =>
      renderUsuarios(contenedor, sesion, Number(b.dataset.editar))
    )
  );

  contenedor.querySelectorAll("[data-borrar]").forEach((b) =>
    b.addEventListener("click", async () => {
      const id = Number(b.dataset.borrar);
      if (id === sesion.id) {
        toast("No podés borrar tu propio usuario.", "error");
        return;
      }
      const ok = await confirmar("Se va a borrar este usuario. No se puede deshacer.", {
        titulo: "Borrar usuario",
        textoOk: "Borrar",
      });
      if (!ok) return;
      try {
        await api(`/usuarios/${id}`, { metodo: "DELETE" });
        await renderUsuarios(contenedor, sesion, null, "Usuario borrado.");
      } catch (error) {
        toast(error.message, "error");
      }
    })
  );

  const cancelar = contenedor.querySelector("#cancelar-edicion");
  if (cancelar) cancelar.addEventListener("click", () => renderUsuarios(contenedor, sesion));
}