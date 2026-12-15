// Error con código HTTP, para cortar la ejecución desde un modelo o controlador.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
