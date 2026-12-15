import { AuthModel } from "../models/auth.model.js";
import { UsuarioModel } from "../models/usuario.model.js";

export class AuthController {
  static async login(req, res) {
    const { usuario, password } = req.body;
    const resultado = await AuthModel.login(usuario, password);
    if (!resultado) {
      return res.status(401).json({ message: "Usuario o contraseña incorrectos" });
    }
    res.status(200).json(resultado);
  }

  // Datos actualizados del usuario logueado
  static async perfil(req, res) {
    const usuario = await UsuarioModel.getById(req.user.id);
    if (!usuario) return res.status(401).json({ message: "El usuario ya no existe" });
    res.status(200).json(usuario);
  }
}
