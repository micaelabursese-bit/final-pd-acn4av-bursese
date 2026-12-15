import { Router } from "express";
import { MetricaController } from "../controllers/metrica.controller.js";
import { authorize } from "../middlewares/authorize.js";
import { validate, validarIds } from "../middlewares/validate.js";
import { metricaSchema } from "../dtos/metrica.dto.js";

// mergeParams permite leer :pilotoId de la ruta padre
export const metricaRoutes = Router({ mergeParams: true });

metricaRoutes.get("/", MetricaController.getByPiloto);
// Cargar y borrar sesiones es tarea del admin
metricaRoutes.post("/", authorize("admin"), validate(metricaSchema), MetricaController.create);
metricaRoutes.delete("/:id", authorize("admin"), validarIds("id"), MetricaController.delete);
