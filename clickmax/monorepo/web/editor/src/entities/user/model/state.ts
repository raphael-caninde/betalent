import type { GetProfileResponseSchema } from '@clickmax/temis-sdk'
import { Mixin } from 'ts-mixer'
import { StatusController } from '@/shared/model/status-controller'
import type { UserService } from './service'

class UserProfileController extends Mixin(StatusController) {
  data: GetProfileResponseSchema | null = null
}

export class UserState {
  profile = new UserProfileController()
}

export class UserActions {
  private service: UserService
  private state: UserState

  constructor(args: { service: UserService; state: UserState }) {
    this.service = args.service
    this.state = args.state
  }

  async fetchProfile() {
    const controller = this.state.profile

    try {
      controller.__prepareFetch()

      const response = await this.service.getProfile()

      controller.data = response
      controller.isSuccess = true

      return { data: response, isSuccess: true }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { error: controller.error, isSuccess: false }
    } finally {
      controller.isLoading = false
    }
  }
}
