import { UsuarioModel } from "../models/usuario.model.js";
import { hashPassword } from "../utils/hash.js";

// El nombre de usuario no se puede repetir (sin importar mayúsculas)
async function usuarioOcupado(usuario, idActual = null) {
  const existente = await UsuarioModel.getByUsuario(usuario);
  return !!existente && existente.id !== idActual;
}

export class UsuarioController {
  static async getAll(req, res) {
    res.status(200).json(await UsuarioModel.getAll());
  }

  static async getById(req, res) {
    const usuario = await UsuarioModel.getById(Number(req.params.id));
    if (!usuario) return res.status(404).json({ message: "Usuario no encontrado" });
    res.status(200).json(usuario);
  }

  static async create(req, res) {
    const datos = { ...req.body };
    if (await usuarioOcupado(datos.usuario)) {
      return res.status(409).json({ message: "Ese usuario ya existe" });
    }
    // Solo los corredores tienen un piloto asociado
    if (datos.rol !== "corredor") datos.pilotoId = null;
    datos.password = await hashPassword(datos.password);

    const nuevo = await UsuarioModel.create(datos);
    res.status(201).json(nuevo);
  }

  static async update(req, res) {
    const id = Number(req.params.id);
    const actual = await UsuarioModel.getById(id);
    if (!actual) return res.status(404).json({ message: "Usuario no encontrado" });

    const datos = { ...req.body };
    if (id === req.user.id && datos.rol && datos.rol !== actual.rol) {
      return res.status(400).json({ message: "No podés cambiar tu propio rol" });
    }

    if (datos.usuario && (await usuarioOcupado(datos.usuario, id))) {
      return res.status(409).json({ message: "Ese usuario ya existe" });
    }

    if (datos.password) datos.password = await hashPassword(datos.password);
    else delete datos.password;

    const rolFinal = datos.rol ?? actual.rol;
    if (rolFinal !== "corredor") datos.pilotoId = null;

    const actualizado = await UsuarioModel.update(id, datos);
    res.status(200).json(actualizado);
  }

  static async delete(req, res) {
    const id = Number(req.params.id);
    if (id === req.user.id) {
      return res.status(400).json({ message: "No podés borrar tu propio usuario" });
    }
    await UsuarioModel.delete(id);
    res.status(200).json({ message: "Usuario borrado" });
  }
}
