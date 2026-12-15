// auth.js
// Login, logout y sesión. El login lo valida la API, que devuelve un token (JWT).
// Los permisos reales los controla el backend; acá solo se ocultan secciones.

import { api, guardarSesion, borrarSesion, getToken, getUsuarioGuardado } from "./api.js";

// Devuelve el usuario si las credenciales son correctas; si no, lanza un error.
export async function login(usuario, password) {
  const respuesta = await api("/auth/login", {
    metodo: "POST",
    datos: { usuario: usuario.trim(), password },
  });
  guardarSesion(respuesta.token, respuesta.usuario);
  return respuesta.usuario;
}

export function logout() {
  borrarSesion();
  window.location.href = "index.html";
}

export function getSesion() {
  return getToken() ? getUsuarioGuardado() : null;
}

export function requerirSesion(rolesPermitidos = null) {
  const sesion = getSesion();
  if (!sesion) {
    window.location.href = "index.html";
    return null;
  }
  if (rolesPermitidos && !rolesPermitidos.includes(sesion.rol)) {
    window.location.href = "app.html";
    return null;
  }
  return sesion;
}

export function tieneRol(...roles) {
  const sesion = getSesion();
  return !!sesion && roles.includes(sesion.rol);
}
