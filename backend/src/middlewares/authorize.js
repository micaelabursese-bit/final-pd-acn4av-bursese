// Permite el acceso solo a los roles indicados
export function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({ message: "No tenés permiso para esta acción" });
    }
    next();
  };
}

// El admin accede a cualquier piloto; el corredor solo al suyo.
// Lee el id del piloto de req.params.pilotoId (o req.params.id).
export function soloPropioPiloto(req, res, next) {
  if (req.user.rol === "admin") return next();

  const pilotoId = Number(req.params.pilotoId ?? req.params.id);
  if (req.user.pilotoId !== pilotoId) {
    return res.status(403).json({ message: "Solo podés acceder a tu propia información" });
  }
  next();
}
