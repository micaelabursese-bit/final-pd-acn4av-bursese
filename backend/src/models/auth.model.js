import { comparePassword } from "../utils/hash.js";
import { generateToken } from "../utils/jwt.js";
import { UsuarioModel } from "./usuario.model.js";

export class AuthModel {
  // Devuelve { token, usuario } o null si las credenciales son incorrectas
  static async login(usuario, password) {
    const encontrado = await UsuarioModel.getByUsuario(usuario);
    if (!encontrado) return null;

    const valida = await comparePassword(password, encontrado.password);
    if (!valida) return null;

    const { password: _omitida, createdAt, updatedAt, ...datos } = encontrado;
    const token = generateToken({
      id: datos.id,
      usuario: datos.usuario,
      nombre: datos.nombre,
      rol: datos.rol,
      pilotoId: datos.pilotoId,
    });
    return { token, usuario: datos };
  }
}
