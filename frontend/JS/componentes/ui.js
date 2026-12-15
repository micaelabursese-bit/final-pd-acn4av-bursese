export function toast(texto, tipo = "ok") {
  let zona = document.getElementById("toast-zona");
  if (!zona) {
    zona = document.createElement("div");
    zona.id = "toast-zona";
    zona.setAttribute("aria-live", "polite");
    document.body.appendChild(zona);
  }
  const t = document.createElement("div");
  t.className = `toast ${tipo}`;
  t.textContent = texto;
  zona.appendChild(t);
  setTimeout(() => {
    t.classList.add("saliendo");
    setTimeout(() => t.remove(), 300);
  }, 3000);
}

export function confirmar(mensaje, { titulo = "Confirmar", textoOk = "Aceptar" } = {}) {
  return new Promise((resolver) => {
    const fondo = document.createElement("div");
    fondo.className = "modal-fondo";
    fondo.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
        <h3 id="modal-titulo"></h3>
        <p></p>
        <div class="modal-acciones">
          <button type="button" class="btn-secundario" data-no>Cancelar</button>
          <button type="button" class="btn-principal" data-si></button>
        </div>
      </div>`;
    fondo.querySelector("h3").textContent = titulo;
    fondo.querySelector("p").textContent = mensaje;
    fondo.querySelector("[data-si]").textContent = textoOk;

    const cerrar = (valor) => {
      document.removeEventListener("keydown", alTeclear);
      fondo.remove();
      resolver(valor);
    };
    const alTeclear = (e) => {
      if (e.key === "Escape") cerrar(false);
    };
    document.addEventListener("keydown", alTeclear);
    fondo.addEventListener("click", (e) => {
      if (e.target === fondo) cerrar(false);
    });
    fondo.querySelector("[data-no]").addEventListener("click", () => cerrar(false));
    fondo.querySelector("[data-si]").addEventListener("click", () => cerrar(true));

    document.body.appendChild(fondo);
    fondo.querySelector("[data-si]").focus();
  });
}
// Deshabilita un botón mientras se espera la respuesta de la API
export async function conBotonOcupado(boton, tarea) {
  const texto = boton.textContent;
  boton.disabled = true;
  boton.textContent = "Guardando…";
  try {
    return await tarea();
  } finally {
    boton.disabled = false;
    boton.textContent = texto;
  }
}
