import Joi from "joi";
import { hoyIso } from "../utils/fechas.js";

// Fecha "YYYY-MM-DD" válida y que no sea futura
export const fechaPasada = Joi.string()
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  .custom((valor, helpers) => {
    const fecha = new Date(`${valor}T00:00:00Z`);
    if (Number.isNaN(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== valor) {
      return helpers.message("La fecha no es válida");
    }
    if (valor > hoyIso()) return helpers.message("La fecha no puede ser futura");
    return valor;
  })
  .messages({ "string.pattern.base": "La fecha debe tener el formato YYYY-MM-DD" });
