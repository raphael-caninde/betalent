export class NoMinimumAgeException extends Error {
  constructor() {
    super('Você deve ter pelo menos 18 anos de idade')
    this.name = 'NoMinimumAgeException'
  }
}
