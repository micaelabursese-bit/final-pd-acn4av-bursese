import { prisma } from "../providers/prisma.provider.js";

// Da al piloto la misma forma que usa el frontend (temporada agrupada)
function formatear(p) {
  if (!p) return p;
  const { carrerasTotales, carrerasCorridas, createdAt, updatedAt, ...resto } = p;
  return { ...resto, temporada: { carrerasTotales, carrerasCorridas } };
}

export class PilotoModel {
  static async getAll() {
    const pilotos = await prisma.piloto.findMany({ orderBy: { id: "asc" } });
    return pilotos.map(formatear);
  }

  static async getById(id) {
    return formatear(await prisma.piloto.findUnique({ where: { id } }));
  }

  static async create(datos) {
    return formatear(await prisma.piloto.create({ data: datos }));
  }

  static async update(id, datos) {
    return formatear(await prisma.piloto.update({ where: { id }, data: datos }));
  }

  static async delete(id) {
    await prisma.piloto.delete({ where: { id } });
  }
}
