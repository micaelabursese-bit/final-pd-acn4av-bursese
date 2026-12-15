import Joi from "joi";
import { fechaPasada } from "./comunes.js";

const campos = {
  fecha: fechaPasada,
  tipoSesion: Joi.string().valid("Carrera", "Práctica"),
  comentario: Joi.string().trim().min(10).max(500),
};

export const bitacoraCrearSchema = Joi.object({
  fecha: campos.fecha.required(),
  tipoSesion: campos.tipoSesion.required(),
  comentario: campos.comentario.required(),
});

export const bitacoraEditarSchema = Joi.object(campos).min(1);
