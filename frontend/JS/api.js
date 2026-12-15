// api.js
// Todas las peticiones al backend pasan por acá: agrega el token y maneja los errores.

import { API_URL } from "./config.js";

const CLAVE_TOKEN = "mk_token";
const CLAVE_SESION = "mk_sesion";

export class ErrorApi extends Error {
  constructor(mensaje, status) {
    super(mensaje);
    this.status = status;
  }
}

export function guardarSesion(token, usuario) {
  sessionStorage.setItem(CLAVE_TOKEN, token);
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
}

export function borrarSesion() {
  sessionStorage.removeItem(CLAVE_TOKEN);
  sessionStorage.removeItem(CLAVE_SESION);
}

export function getToken() {
  return sessionStorage.getItem(CLAVE_TOKEN);
}

export function getUsuarioGuardado() {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE_SESION));
  } catch {
    return null;
  }
}

// api("/pilotos")  ·  api("/usuarios", { metodo: "POST", datos: {...} })
export async function api(ruta, { metodo = "GET", datos } = {}) {
  const opciones = { method: metodo, headers: {} };

  const token = getToken();
  if (token) opciones.headers.Authorization = `Bearer ${token}`;

  if (datos !== undefined) {
    opciones.headers["Content-Type"] = "application/json";
    opciones.body = JSON.stringify(datos);
  }

  let respuesta;
  try {
    respuesta = await fetch(API_URL + ruta, opciones);
  } catch {
    throw new ErrorApi("No se pudo conectar con el servidor. Revisá que la API esté levantada.", 0);
  }

  const cuerpo = await respuesta.json().catch(() => null);

  // Token vencido o inválido: se cierra la sesión y se vuelve al login
  if (respuesta.status === 401 && token) {
    borrarSesion();
    window.location.href = "index.html";
    throw new ErrorApi("Tu sesión venció. Volvé a ingresar.", 401);
  }

  if (!respuesta.ok) {
    const mensaje = cuerpo?.errores?.join(". ") || cuerpo?.message || "Ocurrió un error inesperado.";
    throw new ErrorApi(mensaje, respuesta.status);
  }

  return cuerpo;
}
