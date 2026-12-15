import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import { authRoutes } from "./routes/auth.routes.js";
import { usuarioRoutes } from "./routes/usuario.routes.js";
import { pilotoRoutes } from "./routes/piloto.routes.js";
import { campeonatoRoutes } from "./routes/campeonato.routes.js";
import { HttpError } from "./utils/httpError.js";
import { noEncontrado, errorHandler } from "./middlewares/errorHandler.js";

if (!process.env.JWT_SECRET) {
  console.error("Falta JWT_SECRET en el archivo .env");
  process.exit(1);
}

const app = express();
const port = process.env.PORT || 3000;

// CORS: solo se aceptan peticiones del frontend
const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) callback(null, true);
      else callback(new HttpError(403, "Origen no permitido por CORS"));
    },
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.get("/api", (req, res) => {
  res.json({ message: "API de Maggio Kart funcionando" });
});

app.use("/api/auth", authRoutes);
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/pilotos", pilotoRoutes);
app.use("/api/campeonato", campeonatoRoutes);

app.use(noEncontrado);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});
