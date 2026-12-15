import { Router } from "express";
import { AuthController } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/authenticate.js";
import { validate } from "../middlewares/validate.js";
import { loginSchema } from "../dtos/login.dto.js";

export const authRoutes = Router();

authRoutes.post("/login", validate(loginSchema), AuthController.login);
authRoutes.get("/perfil", authenticate, AuthController.perfil);
