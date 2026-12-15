import Joi from "joi";

const base = {
  nombre: Joi.string().trim().min(2).max(100),
  usuario: Joi.string()
    .trim()
    .min(3)
    .max(30)
    .pattern(/^\S+$/)
    .messages({ "string.pattern.base": "El usuario no puede tener espacios" }),
  password: Joi.string().min(6).max(100),
  rol: Joi.string().valid("admin", "corredor"),
  pilotoId: Joi.number().integer().positive().allow(null),
};

export const usuarioCrearSchema = Joi.object({
  nombre: base.nombre.required(),
  usuario: base.usuario.required(),
  password: base.password.required(),
  rol: base.rol.required(),
  pilotoId: base.pilotoId.default(null),
});

// Al editar todo es opcional; una contraseña vacía significa "no cambiarla"
export const usuarioEditarSchema = Joi.object({
  nombre: base.nombre,
  usuario: base.usuario,
  password: base.password.allow(""),
  rol: base.rol,
  pilotoId: base.pilotoId,
}).min(1);
