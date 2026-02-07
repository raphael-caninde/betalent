<script lang="ts" setup>
import useVuelidate from '@vuelidate/core'
import { computed, reactive } from 'vue'
import { useRouter } from 'vue-router'

import LogoIcon from '@/core/components/icons/logo-icon.vue'
import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { Validators } from '@/core/model/validators'

import { useResetPassword } from '../model/hooks/use-reset-password'
import { IdentityValidators } from '../model/validators'

const router = useRouter()

const formState = reactive({
  token: router.currentRoute.value.query.token as string,
  email: router.currentRoute.value.query.email as string,
  newPassword: '',
  confirmNewPassword: ''
})
const rules = computed(() => ({
  token: {
    required: Validators.required('Token é necessário')
  },
  newPassword: {
    required: Validators.required('Senha é necessário'),
    minLength: IdentityValidators.passwordMinLength
  },
  confirmNewPassword: {
    required: Validators.required('Senha é necessário'),
    minLength: IdentityValidators.passwordMinLength,
    sameAsNewPassword: IdentityValidators.sameAs(formState.newPassword)
  }
}))
const { error: errorToast } = useWebjasperToast()
const validateForm = useVuelidate(rules, formState)

const { mutateAsync: resetPassword, isPending } = useResetPassword()

const email = router.currentRoute.value.query.email as string
const token = router.currentRoute.value.query.token as string

async function onSubmit(e: Event) {
  e.preventDefault()
  try {
    const valid = await validateForm.value.$validate()
    if (!valid) return
    await resetPassword({
      email,
      token,
      password: formState.newPassword,
      password_confirmation: formState.confirmNewPassword
    })
  } catch (error) {
    const messageError = getErrorFromAxios(error)
    errorToast(messageError)
  }
}
</script>

<template>
  <div
    class="w-full h-dvh flex-col flex items-center px-6 pt-[24px] pb-10 md:p-16 md:bg-[url('@/assets/images/background.svg')] md:bg-no-repeat md:bg-cover md:bg-center"
  >
    <div class="w-full flex justify-between items-center mb-[68px] md:mb-[42px]">
      <RouterLink to="/">
        <Button class="!p-0 h-[24px]" link>
          <i class="pi pi-arrow-left !text-[14px]"></i>
          <p class="font-medium underline">Voltar</p>
        </Button>
      </RouterLink>
      <LogoIcon height="25" />
    </div>
    <div class="w-full flex flex-col justify-center md:w-[420px] md:justify-start h-full">
      <div class="mb-8 text-left md:text-center">
        <h1 class="text-h1 font-semibold text-neutral-950 dark:text-neutral-50 leading-[36px] mb-1">
          Redefinir senha
        </h1>
        <h5 class="text-base font-medium text-neutral-600 dark:text-neutral-400">
          Digite sua nova senha abaixo.
        </h5>
      </div>

      <form class="flex flex-col justify-between w-full h-full mb-8 md:h-fit" @submit="onSubmit">
        <div>
          <div class="w-full mb-8">
            <label for="newPassword" class="block font-semibold mb-2 leading-[21px]"
              >Nova senha
              <span class="text-danger-300" v-if="validateForm.newPassword.$errors[0]"
                >*</span
              ></label
            >
            <Password
              id="newPassword"
              type="password"
              placeholder="●●●●●●●●"
              v-model="validateForm.newPassword.$model"
              :invalid="validateForm.newPassword.$error"
              :disabled="isPending"
              toggle-mask
              fluid
              :feedback="false"
            />
            <div
              class="flex items-center gap-1 pl-4 mt-1 text-danger-300"
              v-if="validateForm.newPassword.$errors[0]"
            >
              <i class="pi pi-times" style="font-size: 12px"></i>
              <p class="text-xs">
                {{ validateForm.newPassword.$errors[0].$message }}
              </p>
            </div>
          </div>

          <div class="w-full mb-8">
            <label for="confirmPassword" class="block font-semibold mb-2 leading-[21px]"
              >Confirmar nova senha
              <span class="text-danger-300" v-if="validateForm.confirmNewPassword.$errors[0]"
                >*</span
              ></label
            >
            <Password
              id="confirmPassword"
              type="password"
              placeholder="●●●●●●●●"
              v-model="validateForm.confirmNewPassword.$model"
              :invalid="validateForm.confirmNewPassword.$error"
              :disabled="isPending"
              toggle-mask
              fluid
              :feedback="false"
            />
            <div
              class="flex items-center gap-1 pl-4 mt-1 text-danger-300"
              v-if="validateForm.confirmNewPassword.$errors[0]"
            >
              <i class="pi pi-times" style="font-size: 12px"></i>
              <p class="text-xs">
                {{ validateForm.confirmNewPassword.$errors[0].$message }}
              </p>
            </div>
          </div>
        </div>

        <Button type="submit" rounded label="Resetar senha" fluid :loading="isPending" />
      </form>
    </div>
  </div>
</template>
