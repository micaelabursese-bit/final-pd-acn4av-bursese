import Joi from "joi";

const campos = {
  nombre: Joi.string().trim().min(2).max(100),
  equipo: Joi.string().trim().max(100),
  categoria: Joi.string().trim().max(100),
  competencia: Joi.string().trim().max(100),
  posicion: Joi.number().integer().min(0),
  puntos: Joi.number().integer().min(0),
  podios: Joi.number().integer().min(0),
  carrerasTotales: Joi.number().integer().min(0),
  carrerasCorridas: Joi.number().integer().min(0),
  edad: Joi.number().integer().min(5).max(100).allow(null),
  peso: Joi.number().positive().max(300).allow(null),
  altura: Joi.number().integer().min(50).max(250).allow(null),
  foto: Joi.string().trim().max(500).allow("", null),
};

export const pilotoCrearSchema = Joi.object({ ...campos, nombre: campos.nombre.required() });
export const pilotoEditarSchema = Joi.object(campos).min(1);
