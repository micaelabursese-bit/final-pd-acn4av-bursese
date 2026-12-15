import { PilotoModel } from "../models/piloto.model.js";

export class PilotoController {
  // El admin ve todos los pilotos; el corredor, solo el suyo
  static async getAll(req, res) {
    if (req.user.rol === "admin") {
      return res.status(200).json(await PilotoModel.getAll());
    }
    const propio = req.user.pilotoId ? await PilotoModel.getById(req.user.pilotoId) : null;
    res.status(200).json(propio ? [propio] : []);
  }

  static async getById(req, res) {
    const piloto = await PilotoModel.getById(Number(req.params.id));
    if (!piloto) return res.status(404).json({ message: "Piloto no encontrado" });
    res.status(200).json(piloto);
  }

  static async create(req, res) {
    res.status(201).json(await PilotoModel.create(req.body));
  }

  static async update(req, res) {
    res.status(200).json(await PilotoModel.update(Number(req.params.id), req.body));
  }

  static async delete(req, res) {
    await PilotoModel.delete(Number(req.params.id));
    res.status(200).json({ message: "Piloto borrado" });
  }
}
