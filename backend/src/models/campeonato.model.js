import { prisma } from "../providers/prisma.provider.js";
import { aFecha, aIso, hoyIso } from "../utils/fechas.js";

export class CampeonatoModel {
  // La próxima carrera desde hoy; si no hay, la última que se corrió
  static async proximaCarrera() {
    const hoy = aFecha(hoyIso());
    const carrera =
      (await prisma.carrera.findFirst({ where: { fecha: { gte: hoy } }, orderBy: { fecha: "asc" } })) ??
      (await prisma.carrera.findFirst({ orderBy: { fecha: "desc" } }));
    return carrera ? { ...carrera, fecha: aIso(carrera.fecha) } : null;
  }

  static async clasificacion() {
    return prisma.clasificacion.findMany({ orderBy: { puntos: "desc" } });
  }
}
