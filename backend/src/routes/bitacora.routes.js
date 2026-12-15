import { Router } from "express";
import { BitacoraController } from "../controllers/bitacora.controller.js";
import { validate, validarIds } from "../middlewares/validate.js";
import { bitacoraCrearSchema, bitacoraEditarSchema } from "../dtos/bitacora.dto.js";

// El admin y el corredor dueño de la bitácora pueden gestionarla
export const bitacoraRoutes = Router({ mergeParams: true });

bitacoraRoutes.get("/", BitacoraController.getByPiloto);
bitacoraRoutes.post("/", validate(bitacoraCrearSchema), BitacoraController.create);
bitacoraRoutes.put("/:id", validarIds("id"), validate(bitacoraEditarSchema), BitacoraController.update);
bitacoraRoutes.delete("/:id", validarIds("id"), BitacoraController.delete);
