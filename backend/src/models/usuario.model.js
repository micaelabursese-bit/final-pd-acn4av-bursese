import { prisma } from "../providers/prisma.provider.js";

// Campos que se pueden mostrar (nunca la contraseña)
const publico = {
  id: true,
  nombre: true,
  usuario: true,
  rol: true,
  foto: true,
  pilotoId: true,
};

export class UsuarioModel {
  static async getAll() {
    return prisma.usuario.findMany({ select: publico, orderBy: { id: "asc" } });
  }

  static async getById(id) {
    return prisma.usuario.findUnique({ where: { id }, select: publico });
  }

  // Incluye la contraseña hasheada: solo para el login
  static async getByUsuario(usuario) {
    return prisma.usuario.findFirst({
      where: { usuario: { equals: usuario, mode: "insensitive" } },
    });
  }

  static async create(datos) {
    return prisma.usuario.create({ data: datos, select: publico });
  }

  static async update(id, datos) {
    return prisma.usuario.update({ where: { id }, data: datos, select: publico });
  }

  static async delete(id) {
    await prisma.usuario.delete({ where: { id } });
  }
}
