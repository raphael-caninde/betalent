import type { UserRepository } from '../api/repository'

export interface UserService {
  getProfile(): ReturnType<UserRepository['getProfile']>
}

export class UserServiceImpl implements UserService {
  private repository: UserRepository

  constructor(args: { repository: UserRepository }) {
    this.repository = args.repository
  }

  getProfile() {
    return this.repository.getProfile()
  }
}
