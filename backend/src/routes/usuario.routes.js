import { Router } from "express";
import { UsuarioController } from "../controllers/usuario.controller.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { validate, validarIds } from "../middlewares/validate.js";
import { usuarioCrearSchema, usuarioEditarSchema } from "../dtos/usuario.dto.js";

export const usuarioRoutes = Router();

// Toda la gestión de usuarios es solo para el admin
usuarioRoutes.use(authenticate, authorize("admin"));

usuarioRoutes.get("/", UsuarioController.getAll);
usuarioRoutes.get("/:id", validarIds("id"), UsuarioController.getById);
usuarioRoutes.post("/", validate(usuarioCrearSchema), UsuarioController.create);
usuarioRoutes.put("/:id", validarIds("id"), validate(usuarioEditarSchema), UsuarioController.update);
usuarioRoutes.delete("/:id", validarIds("id"), UsuarioController.delete);
