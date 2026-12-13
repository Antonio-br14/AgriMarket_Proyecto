export class ErrorAgriMarket extends Error {
  constructor(mensaje) {
    super(mensaje)
    this.name = new.target.name
  }
}

export class ErrorDeValidacion extends ErrorAgriMarket {}

export class ErrorDeAutenticacion extends ErrorAgriMarket {}

export class ErrorDeNegocio extends ErrorAgriMarket {}

export class NoEncontrado extends ErrorAgriMarket {}
