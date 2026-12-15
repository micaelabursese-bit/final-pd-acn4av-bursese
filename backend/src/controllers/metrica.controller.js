import { MetricaModel } from "../models/metrica.model.js";

export class MetricaController {
  static async getByPiloto(req, res) {
    res.status(200).json(await MetricaModel.getByPiloto(Number(req.params.pilotoId)));
  }

  static async create(req, res) {
    const nueva = await MetricaModel.create(Number(req.params.pilotoId), req.body);
    res.status(201).json(nueva);
  }

  static async delete(req, res) {
    const borrada = await MetricaModel.delete(Number(req.params.id), Number(req.params.pilotoId));
    if (!borrada) return res.status(404).json({ message: "Sesión de métricas no encontrada" });
    res.status(200).json({ message: "Sesión borrada" });
  }
}
