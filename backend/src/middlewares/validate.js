// Mensajes de error de Joi en castellano
const mensajes = {
  "any.required": "{{#label}} es obligatorio",
  "any.only": "{{#label}} tiene un valor no permitido",
  "string.base": "{{#label}} debe ser un texto",
  "string.empty": "{{#label}} no puede estar vacío",
  "string.min": "{{#label}} debe tener al menos {{#limit}} caracteres",
  "string.max": "{{#label}} puede tener como máximo {{#limit}} caracteres",
  "number.base": "{{#label}} debe ser un número",
  "number.integer": "{{#label}} debe ser un número entero",
  "number.positive": "{{#label}} debe ser mayor a 0",
  "number.min": "{{#label}} debe ser mayor o igual a {{#limit}}",
  "number.max": "{{#label}} debe ser menor o igual a {{#limit}}",
  "array.base": "{{#label}} debe ser una lista",
  "array.min": "{{#label}} debe tener al menos {{#limit}} valores",
  "array.max": "{{#label}} puede tener como máximo {{#limit}} valores",
  "object.base": "El cuerpo de la petición debe ser un objeto",
  "object.min": "No se envió ningún dato para actualizar",
};

// Valida req.body con un esquema de Joi y lo reemplaza por el valor limpio
export function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body ?? {}, {
      abortEarly: false,
      stripUnknown: true,
      messages: mensajes,
      errors: { wrap: { label: false } },
    });
    if (error) {
      return res.status(400).json({
        message: "Datos inválidos",
        errores: error.details.map((d) => d.message),
      });
    }
    req.body = value;
    next();
  };
}

// Valida que los parámetros de ruta indicados sean números enteros positivos
export function validarIds(...nombres) {
  return (req, res, next) => {
    for (const nombre of nombres) {
      const valor = Number(req.params[nombre]);
      if (!Number.isInteger(valor) || valor <= 0) {
        return res.status(400).json({ message: `El parámetro ${nombre} no es válido` });
      }
    }
    next();
  };
}
