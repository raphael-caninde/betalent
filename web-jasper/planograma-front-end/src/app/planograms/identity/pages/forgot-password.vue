<script lang="ts" setup>
import useVuelidate from '@vuelidate/core'
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'

import LogoIcon from '@/core/components/icons/logo-icon.vue'
import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { Validators } from '@/core/model/validators'

import { useForgotPassword } from '../model/hooks/use-forgot-password'
import { IdentityValidators } from '../model/validators'

const formState = ref({
  email: ''
})
const rules = computed(() => ({
  email: {
    required: Validators.required('Email é necessário'),
    email: IdentityValidators.email('Email inválido')
  }
}))
const { error: errorToast } = useWebjasperToast()
const validateForm = useVuelidate(rules, formState)
const { mutateAsync: forgotPassword, isPending } = useForgotPassword()
async function onSubmit(e: Event) {
  e.preventDefault()
  try {
    const valid = await validateForm.value.$validate()
    if (!valid) return
    await forgotPassword({
      email: formState.value.email
    })
  } catch (error) {
    const messageError = getErrorFromAxios(error)
    errorToast(messageError)
  }
}
</script>

<template>
  <div
    class="w-full h-dvh flex-col flex items-center px-6 pt-6 pb-12 md:p-16 md:bg-[url('@/assets/images/background.svg')] md:bg-no-repeat md:bg-cover md:bg-center"
  >
    <div class="w-full flex justify-between items-center mb-[68px] md:mb-[42px]">
      <RouterLink to="/">
        <Button class="!p-0 h-[24px]" link>
          <i class="pi pi-arrow-left !text-[14px]"></i>
          <p class="underline font-medium">Voltar</p>
        </Button>
      </RouterLink>
      <LogoIcon height="25" />
    </div>
    <div class="w-full h-full flex flex-col items-center md:w-[420px] md:justify-start">
      <div class="text-left mb-8 md:text-center">
        <h1 class="text-h1 font-semibold text-neutral-950 dark:text-neutral-50 leading-[36px] mb-1">
          Esqueceu a senha?
        </h1>
        <h5 class="text-base font-medium text-neutral-600 dark:text-neutral-400 leading-[19.2px]">
          Insira seu email e enviaremos instruções para redefinir sua senha.
        </h5>
      </div>
      <form class="w-full h-full flex flex-col justify-between md:h-fit" @submit="onSubmit">
        <div class="w-full mb-12">
          <label for="email" class="block font-medium mb-2 leading-[21px]">
            Email
            <span class="text-danger-300" v-if="validateForm.email.$errors[0]">*</span></label
          >
          <InputText
            fluid
            id="email"
            type="email"
            placeholder="example@email.com"
            v-model="validateForm.email.$model"
            :invalid="validateForm.email.$error"
            :disabled="isPending"
          ></InputText>
          <div
            class="flex gap-1 items-center pl-4 mt-1 text-danger-300"
            v-if="validateForm.email.$errors[0]"
          >
            <i class="pi pi-times" style="font-size: 12px"></i>
            <p class="text-xs">
              {{ validateForm.email.$errors[0].$message }}
            </p>
          </div>
        </div>
        <Button type="submit" rounded label="Enviar" fluid :loading="isPending" />
      </form>
    </div>
  </div>
</template>
