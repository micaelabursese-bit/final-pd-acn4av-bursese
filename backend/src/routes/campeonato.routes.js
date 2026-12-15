import { Router } from "express";
import { CampeonatoController } from "../controllers/campeonato.controller.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";

export const campeonatoRoutes = Router();

campeonatoRoutes.use(authenticate);

campeonatoRoutes.get("/proxima-carrera", CampeonatoController.proximaCarrera);
campeonatoRoutes.get("/clasificacion", CampeonatoController.clasificacion);
campeonatoRoutes.get("/resumen", authorize("admin"), CampeonatoController.resumen);
