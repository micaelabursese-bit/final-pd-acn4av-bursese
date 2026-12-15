import { HttpError } from "../utils/httpError.js";

// Ruta inexistente
export function noEncontrado(req, res) {
  res.status(404).json({ message: "Recurso no encontrado" });
}

// Captura los errores de toda la app (Express 5 también captura los de funciones async)
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err.code === "P2025") {
    return res.status(404).json({ message: "Registro no encontrado" });
  }
  if (err.code === "P2002") {
    return res.status(409).json({ message: "Ya existe un registro con esos datos" });
  }
  if (err.code === "P2003") {
    return res.status(400).json({ message: "El piloto indicado no existe" });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "El cuerpo de la petición no es un JSON válido" });
  }
  console.error(err);
  res.status(500).json({ message: "Error interno del servidor" });
}
