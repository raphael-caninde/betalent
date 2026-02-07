import { randomUUID } from 'node:crypto'

export default ({
  Model,
}) => class Address extends Model {
  static tableName = 'Addresses'
  static updatedAt = 'updated_at'
  static deletedAt = 'deleted_at'

  static columns = [
    'id',
    'user_id',
    'country',
    'city',
    'state',
    'zip_code',
    'street',
    'number',
    'neighborhood',
    'complement',
    'created_at',
    'updated_at',
  ]

  static findById(id) {
    return this.find({ id })
  }

  static findByOwner(userId) {
    return this.query().returning(...this.columns).where({ user_id: userId }).fetch().run()
  }

  static async createOrUpdate(
    userId, {
      country,
      city,
      state,
      zipCode,
      street,
      number,
      neighborhood,
      complement,
    }) {
    const addressExists = await this.query().where({ user_id: userId }).fetch().run()

    if (addressExists.length === 0) {
      const address = await this.query()
        .returning(...this.columns)
        .insert({
          id: randomUUID(),
          user_id: userId,
          country,
          city,
          state,
          zip_code: zipCode,
          street,
          number,
          neighborhood,
          complement,
        })
        .run()

      return address
    }
    const address = await this.query()
      .returning(...this.columns)
      .where({ user_id: userId })
      .whereNull('deleted_at')
      .update({
        country,
        city,
        state,
        zip_code: zipCode,
        street,
        number,
        neighborhood,
        complement,
      })
      .run()

    return address
  }

  static async updateById({ userId, id }, data) {
    return this.query()
      .returning(...this.columns)
      .where({ user_id: userId, id })
      .whereNull('deleted_at')
      .update(data)
      .run()
  }
}
