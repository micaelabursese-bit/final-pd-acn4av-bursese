import Joi from "joi";
import { fechaPasada } from "./comunes.js";

export const metricaSchema = Joi.object({
  fecha: fechaPasada.required(),
  circuito: Joi.string().trim().min(2).max(100).required(),
  vueltas: Joi.array().items(Joi.number().positive()).min(2).max(200).required(),
  tempMotor: Joi.array().items(Joi.number().min(-20).max(300)).required(),
}).custom((valor, helpers) => {
  if (valor.tempMotor.length !== valor.vueltas.length) {
    return helpers.message("Tiene que haber una temperatura por cada vuelta");
  }
  return valor;
});
