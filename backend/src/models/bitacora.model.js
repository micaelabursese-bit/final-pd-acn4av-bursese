import { prisma } from "../providers/prisma.provider.js";
import { aFecha, aIso } from "../utils/fechas.js";

function formatear(e) {
  const { createdAt, updatedAt, ...resto } = e;
  return { ...resto, fecha: aIso(e.fecha) };
}

export class BitacoraModel {
  static async getByPiloto(pilotoId) {
    const entradas = await prisma.bitacora.findMany({
      where: { pilotoId },
      orderBy: [{ fecha: "desc" }, { id: "desc" }],
    });
    return entradas.map(formatear);
  }

  static async create(pilotoId, datos) {
    const nueva = await prisma.bitacora.create({
      data: { ...datos, pilotoId, fecha: aFecha(datos.fecha) },
    });
    return formatear(nueva);
  }

  // Devuelve null si la entrada no existe o no es de ese piloto
  static async update(id, pilotoId, datos) {
    const existe = await prisma.bitacora.findFirst({ where: { id, pilotoId } });
    if (!existe) return null;
    const data = { ...datos };
    if (data.fecha) data.fecha = aFecha(data.fecha);
    return formatear(await prisma.bitacora.update({ where: { id }, data }));
  }

  static async delete(id, pilotoId) {
    const { count } = await prisma.bitacora.deleteMany({ where: { id, pilotoId } });
    return count > 0;
  }

  static async count() {
    return prisma.bitacora.count();
  }
}
