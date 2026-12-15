import { BitacoraModel } from "../models/bitacora.model.js";

export class BitacoraController {
  static async getByPiloto(req, res) {
    res.status(200).json(await BitacoraModel.getByPiloto(Number(req.params.pilotoId)));
  }

  static async create(req, res) {
    const nueva = await BitacoraModel.create(Number(req.params.pilotoId), req.body);
    res.status(201).json(nueva);
  }

  static async update(req, res) {
    const editada = await BitacoraModel.update(
      Number(req.params.id),
      Number(req.params.pilotoId),
      req.body
    );
    if (!editada) return res.status(404).json({ message: "Experiencia no encontrada" });
    res.status(200).json(editada);
  }

  static async delete(req, res) {
    const borrada = await BitacoraModel.delete(Number(req.params.id), Number(req.params.pilotoId));
    if (!borrada) return res.status(404).json({ message: "Experiencia no encontrada" });
    res.status(200).json({ message: "Experiencia borrada" });
  }
}
