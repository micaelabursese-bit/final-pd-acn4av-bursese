import { prisma } from "../providers/prisma.provider.js";
import { aFecha, aIso } from "../utils/fechas.js";

function formatear(m) {
  const { createdAt, ...resto } = m;
  return { ...resto, fecha: aIso(m.fecha) };
}

export class MetricaModel {
  static async getByPiloto(pilotoId) {
    const metricas = await prisma.metrica.findMany({
      where: { pilotoId },
      orderBy: [{ fecha: "desc" }, { id: "desc" }],
    });
    return metricas.map(formatear);
  }

  static async create(pilotoId, datos) {
    const nueva = await prisma.metrica.create({
      data: { ...datos, pilotoId, fecha: aFecha(datos.fecha) },
    });
    return formatear(nueva);
  }

  // Devuelve false si la sesión no existe o no es de ese piloto
  static async delete(id, pilotoId) {
    const { count } = await prisma.metrica.deleteMany({ where: { id, pilotoId } });
    return count > 0;
  }

  static async count() {
    return prisma.metrica.count();
  }
}
