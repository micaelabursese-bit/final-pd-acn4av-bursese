import { api } from "../api.js";
import { escapar, formatearFecha } from "../utils.js";
import { obtenerPilotos, elegirPilotoId, renderSelector, conectarSelector } from "./selectorPiloto.js";
import { toast, confirmar, conBotonOcupado } from "./ui.js";

export async function renderBitacora(contenedor, sesion, navegar, mensaje = "", editandoId = null) {
  const pilotos = await obtenerPilotos();
  const pilotoId = elegirPilotoId(sesion, pilotos);
  if (!pilotoId) {
    contenedor.innerHTML = `<section class="pantalla"><p class="vacio">No hay pilotos cargados.</p></section>`;
    return;
  }
  // La API devuelve las experiencias de la más nueva a la más vieja
  const propias = await api(`/pilotos/${pilotoId}/bitacora`);
  const editando = propias.find((e) => e.id === editandoId) || null;

  const hoy = new Date().toISOString().slice(0, 10);

  const lista = propias.length
    ? propias
        .map(
          (e) => `
        <article class="entrada ${e.id === editandoId ? "editando" : ""}">
          <div class="entrada-cabecera">
            <strong>${formatearFecha(e.fecha)} · ${escapar(e.tipoSesion)}</strong>
            <span class="acciones-fila">
              <button class="btn-borrar" data-editar="${e.id}" aria-label="Editar entrada">Editar</button>
              <button class="btn-borrar" data-borrar="${e.id}" aria-label="Borrar entrada">Borrar</button>
            </span>
          </div>
          <p>${escapar(e.comentario)}</p>
        </article>`
        )
        .join("")
    : `<p class="vacio">Todavía no hay experiencias cargadas.</p>`;

  const tipoActual = editando ? editando.tipoSesion : "Carrera";

  contenedor.innerHTML = `
    <section class="pantalla">
      <div class="encabezado">
        <button class="btn-volver" data-ir="perfil">‹ Volver</button>
      </div>

      <div class="encabezado-pagina">
        <div>
          <p class="eyebrow">Diario del piloto</p>
          <h1 class="titulo-pagina">Bitácora de experiencia</h1>
        </div>
        ${renderSelector(sesion, pilotos, pilotoId)}
      </div>

      <div class="grid-bitacora">
        <form id="form-bitacora" class="card" novalidate>
          <h3>${editando ? "Editar experiencia" : "Nueva experiencia"}</h3>

          <label for="fecha">Fecha de sesión</label>
          <input type="date" id="fecha" max="${hoy}" value="${editando ? editando.fecha : ""}" />
          <p class="error" data-error="fecha" hidden></p>

          <span class="etiqueta">Tipo de sesión</span>
          <div class="radios">
            <label><input type="radio" name="tipo" value="Carrera" ${tipoActual === "Carrera" ? "checked" : ""} /> Carrera</label>
            <label><input type="radio" name="tipo" value="Práctica" ${tipoActual === "Práctica" ? "checked" : ""} /> Práctica</label>
          </div>

          <label for="comentario">¿Cómo te sentiste en pista?</label>
          <textarea id="comentario" rows="6" maxlength="500"
            placeholder="Escribí sensaciones sobre el karting, chasis, motor o pista...">${editando ? escapar(editando.comentario) : ""}</textarea>
          <p class="error" data-error="comentario" hidden></p>

          <button type="submit" class="btn-principal">${editando ? "Guardar cambios" : "Guardar experiencia"}</button>
          ${editando ? `<button type="button" class="btn-secundario" id="cancelar-edicion">Cancelar</button>` : ""}
        </form>

        <div class="card">
          <h3>Experiencias guardadas</h3>
          ${lista}
        </div>
      </div>
    </section>`;

  if (mensaje) toast(mensaje);

  const form = contenedor.querySelector("#form-bitacora");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fecha = form.querySelector("#fecha").value;
    const comentario = form.querySelector("#comentario").value.trim();
    const tipoSesion = form.querySelector('input[name="tipo"]:checked').value;

    const errores = {};
    if (!fecha) errores.fecha = "Elegí la fecha de la sesión.";
    else if (fecha > hoy) errores.fecha = "La fecha no puede ser futura.";
    if (comentario.length < 10) errores.comentario = "Escribí al menos 10 caracteres.";

    form.querySelectorAll("[data-error]").forEach((p) => {
      const msg = errores[p.dataset.error];
      p.textContent = msg || "";
      p.hidden = !msg;
    });
    if (Object.keys(errores).length) return;

    const ruta = `/pilotos/${pilotoId}/bitacora`;
    try {
      await conBotonOcupado(form.querySelector('button[type="submit"]'), () =>
        editando
          ? api(`${ruta}/${editando.id}`, { metodo: "PUT", datos: { fecha, tipoSesion, comentario } })
          : api(ruta, { metodo: "POST", datos: { fecha, tipoSesion, comentario } })
      );
      await renderBitacora(
        contenedor,
        sesion,
        navegar,
        editando ? "Experiencia actualizada." : "Experiencia guardada correctamente."
      );
    } catch (error) {
      toast(error.message, "error");
    }
  });

  contenedor.querySelectorAll("[data-editar]").forEach((b) =>
    b.addEventListener("click", () =>
      renderBitacora(contenedor, sesion, navegar, "", Number(b.dataset.editar))
    )
  );

  contenedor.querySelectorAll("[data-borrar]").forEach((b) =>
    b.addEventListener("click", async () => {
      const ok = await confirmar("Se va a borrar esta experiencia. No se puede deshacer.", {
        titulo: "Borrar experiencia",
        textoOk: "Borrar",
      });
      if (!ok) return;
      try {
        await api(`/pilotos/${pilotoId}/bitacora/${b.dataset.borrar}`, { metodo: "DELETE" });
        await renderBitacora(contenedor, sesion, navegar, "Experiencia borrada.");
      } catch (error) {
        toast(error.message, "error");
      }
    })
  );

  const cancelar = contenedor.querySelector("#cancelar-edicion");
  if (cancelar) cancelar.addEventListener("click", () => renderBitacora(contenedor, sesion, navegar));

  contenedor
    .querySelectorAll("[data-ir]")
    .forEach((b) => b.addEventListener("click", () => navegar(b.dataset.ir)));
  conectarSelector(() => renderBitacora(contenedor, sesion, navegar));
}