// Las fechas se guardan como DATE en la base y viajan como "YYYY-MM-DD".
export function aFecha(iso) {
  return new Date(`${iso}T00:00:00.000Z`);
}

export function aIso(fecha) {
  return fecha.toISOString().slice(0, 10);
}

export function hoyIso() {
  const ahora = new Date();
  const local = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}
