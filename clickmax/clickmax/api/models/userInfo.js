import { randomUUID } from 'node:crypto'

export default ({
  Model,
  string,
}) => class UserInfo extends Model {
  static tableName = 'UserInfos'

  static updatedAt = 'updated_at'

  static parser = {
  }

  static serializers = {
  }

  static get fields() {
    return {
      name: string(),
      ownerId: string(),
      birthDate: string(),
      cpf: string({
        pattern: '^\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}$',
      }),
    }
  }

  static findByOwner(userId) {
    return this.find({ owner_id: userId })
  }

  static updateByOwner(userId, data) {
    return this.query()
      .returning('id', 'owner_id', 'cpf')
      .where('owner_id', userId)
      .update(data)
      .run()
  }

  static async create({ userId, cpf, birthDate }) {
    try {
      const [userInfo] = await this.query()
        .returning('id', 'owner_id', 'cpf')
        .insert({
          id: randomUUID(),
          owner_id: userId,
          cpf,
          birth_date: birthDate,
        })
        .run()
      return userInfo
    } catch (error) {
      if (error.message.toLowerCase().includes('unique')) {
        return this.create({ cpf, userId, birthDate })
      }
      throw error
    }
  }
}
