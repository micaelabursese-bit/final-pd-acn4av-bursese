import { CampeonatoModel } from "../models/campeonato.model.js";
import { PilotoModel } from "../models/piloto.model.js";
import { UsuarioModel } from "../models/usuario.model.js";
import { MetricaModel } from "../models/metrica.model.js";
import { BitacoraModel } from "../models/bitacora.model.js";

export class CampeonatoController {
  static async proximaCarrera(req, res) {
    const carrera = await CampeonatoModel.proximaCarrera();
    if (!carrera) return res.status(404).json({ message: "No hay carreras cargadas" });
    res.status(200).json(carrera);
  }

  static async clasificacion(req, res) {
    res.status(200).json(await CampeonatoModel.clasificacion());
  }

  // Totales para el panel del admin
  static async resumen(req, res) {
    const [pilotos, usuarios, sesiones, experiencias] = await Promise.all([
      PilotoModel.getAll(),
      UsuarioModel.getAll(),
      MetricaModel.count(),
      BitacoraModel.count(),
    ]);
    res.status(200).json({
      pilotos: pilotos.length,
      usuarios: usuarios.length,
      sesiones,
      experiencias,
    });
  }
}
