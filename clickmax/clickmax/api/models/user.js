export default ({
  Model,
  string,
  boolean,
  object,
  number,
}) => class User extends Model {
  static tableName = 'Users'

  static updatedAt = 'updated_at'

  static parser = {
  }

  static serializers = {
    template: template => !!template,
    active: active => !!active,
    code: code => code || null,
    kyc: kyc => kyc || null,
    configs: configs => configs || null,
  }

  static get fields() {
    return {
      name: string(),
      firstName: string(),
      lastName: string(),
      email: string({
        format: 'email',
      }),
      phone: string({
        pattern: '^[0-9 ()-]*$',
      }),
      password: string({
        // Pelo menos 8 e até 32 caracteres
        // Pelo menos 1 caractere maiusculo, 1 minusculo, 1 especial e 1 número
        pattern: '^(?=.*\\d)(?=.*[a-zA-Z])(?=.*[A-Z])(?=.*[-#$.%&*@!])(?=.*[a-zA-Z]).{8,32}$',
      }),
      active: boolean(true),
      template: boolean(true),
      token: string(true),
      code: object(
        {
          code: string(),
          tries: number(),
          expirationTime: string(),
        },
      ),
      kyc: object({}),
      configs: object({}),
    }
  }

  static findById(id) {
    return this.find({ id })
  }

  static updateById(id, data) {
    return this.query()
      .returning('id', 'first_name', 'last_name', 'email', 'phone', 'password')
      .where('id', id)
      .update(data)
      .run()
  }
}
