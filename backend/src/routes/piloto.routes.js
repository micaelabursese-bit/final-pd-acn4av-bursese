import { Router } from "express";
import { PilotoController } from "../controllers/piloto.controller.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize, soloPropioPiloto } from "../middlewares/authorize.js";
import { validate, validarIds } from "../middlewares/validate.js";
import { pilotoCrearSchema, pilotoEditarSchema } from "../dtos/piloto.dto.js";
import { metricaRoutes } from "./metrica.routes.js";
import { bitacoraRoutes } from "./bitacora.routes.js";

export const pilotoRoutes = Router();

pilotoRoutes.use(authenticate);

pilotoRoutes.get("/", PilotoController.getAll);
pilotoRoutes.get("/:id", validarIds("id"), soloPropioPiloto, PilotoController.getById);
pilotoRoutes.post("/", authorize("admin"), validate(pilotoCrearSchema), PilotoController.create);
pilotoRoutes.put("/:id", authorize("admin"), validarIds("id"), validate(pilotoEditarSchema), PilotoController.update);
pilotoRoutes.delete("/:id", authorize("admin"), validarIds("id"), PilotoController.delete);

// Recursos de cada piloto: /api/pilotos/:pilotoId/metricas y /bitacora
pilotoRoutes.use("/:pilotoId/metricas", validarIds("pilotoId"), soloPropioPiloto, metricaRoutes);
pilotoRoutes.use("/:pilotoId/bitacora", validarIds("pilotoId"), soloPropioPiloto, bitacoraRoutes);
