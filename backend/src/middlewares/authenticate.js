import { verifyToken } from "../utils/jwt.js";

// Verifica el token "Bearer" y deja los datos del usuario en req.user
export const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Falta el token de acceso" });
  }

  const token = header.split(" ")[1];
  try {
    req.user = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({ message: "Token inválido o vencido" });
  }
};
