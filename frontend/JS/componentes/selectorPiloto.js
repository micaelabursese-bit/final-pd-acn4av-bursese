import { api } from "../api.js";
import { escapar } from "../utils.js";
import { toast } from "./ui.js";

const CLAVE = "mk_piloto_sel";

// El admin recibe todos los pilotos; el corredor, solo el suyo (lo filtra la API)
export function obtenerPilotos() {
  return api("/pilotos");
}

export function elegirPilotoId(sesion, pilotos) {
  if (sesion.rol === "corredor") return sesion.pilotoId;
  const guardado = Number(sessionStorage.getItem(CLAVE));
  return pilotos.some((p) => p.id === guardado) ? guardado : pilotos[0]?.id ?? null;
}

export function seleccionarPiloto(id) {
  sessionStorage.setItem(CLAVE, String(id));
}

export function renderSelector(sesion, pilotos, actual) {
  if (sesion.rol !== "admin" || !pilotos.length) return "";
  const opciones = pilotos
    .map(
      (p) =>
        `<option value="${p.id}" ${p.id === actual ? "selected" : ""}>${escapar(p.nombre)}</option>`
    )
    .join("");
  return `<label class="selector-piloto">Piloto <select id="selector-piloto">${opciones}</select></label>`;
}

export function conectarSelector(alCambiar) {
  const select = document.getElementById("selector-piloto");
  if (!select) return;
  select.addEventListener("change", () => {
    seleccionarPiloto(select.value);
    Promise.resolve(alCambiar()).catch((error) => toast(error.message, "error"));
  });
}
