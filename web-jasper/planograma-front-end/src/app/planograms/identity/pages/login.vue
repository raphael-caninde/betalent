<script lang="ts" setup>
import useVuelidate from '@vuelidate/core'
import { computed, reactive, ref } from 'vue'

import DismissIcon from '@/core/components/icons/dismiss-icon.vue'
import FacebookIcon from '@/core/components/icons/facebook-icon.vue'
import InstagramIcon from '@/core/components/icons/instagram-icon.vue'
import LinkedinIcon from '@/core/components/icons/linkedin-icon.vue'
import LogoIcon from '@/core/components/icons/logo-icon.vue'
import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { Validators } from '@/core/model/validators'

import { useLogin } from '../model/hooks/use-login'
import { IdentityValidators } from '../model/validators'

const keepLoggedIn = ref(false)
const errorMessage = ref<null | string>(null)
const formState = reactive({
  username: '',
  password: ''
})
const rules = computed(() => ({
  username: {
    required: Validators.required('Usuário é obrigatório')
  },
  password: {
    required: Validators.required('Senha é obrigatória'),
    minLength: IdentityValidators.passwordMinLength
  }
}))
const validateForm = useVuelidate(rules, formState)
const { mutateAsync: login, isPending } = useLogin()
async function onSubmit(e: Event) {
  e.preventDefault()
  errorMessage.value = null
  try {
    const valid = await validateForm.value.$validate()
    if (!valid) return
    await login({ username: formState.username, password: formState.password })
  } catch (error) {
    errorMessage.value = getErrorFromAxios(error)
  }
}
</script>

<template>
  <div
    class="w-full flex-col flex items-center px-6 pt-[24px] pb-10 md:px-16 md:pt-16 md:bg-[url('@/assets/images/background.svg')] md:bg-no-repeat md:bg-cover md:bg-center md:h-dvh"
  >
    <div class="w-full flex justify-end items-center mb-[68px] md:mb-[42px]">
      <LogoIcon height="25" />
    </div>
    <div class="w-full flex flex-col items-center justify-center md:w-[420px] md:justify-start">
      <div class="mb-8 text-center">
        <h1
          class="text-h1 font-semibold text-neutral-950 dark:text-neutral-50 leading-[36px] mb-[12px]"
        >
          Login
        </h1>
        <h5 class="text-base font-medium text-neutral-600 dark:text-neutral-400">
          Para entrar, insira seu usuario e senha
        </h5>
      </div>

      <div
        class="flex items-center bg-danger-500 bg-opacity-10 w-full px-6 h-[60px] rounded-xl mb-5"
        v-if="errorMessage"
      >
        <span
          class="bg-danger-500 w-5 h-5 mr-3 transform rotate-45 rounded-sm flex items-center justify-center"
        >
          <DismissIcon class="w-3 h-3 transform rotate-45 fill-neutral-950" />
        </span>
        <p>{{ errorMessage }}</p>
      </div>

      <form class="w-full mb-4" @submit="onSubmit">
        <div class="w-full mb-8">
          <label for="username" class="block font-semibold mb-2 leading-[21px]">
            Usuário
            <span class="text-danger-300" v-if="validateForm.username.$errors[0] || errorMessage"
              >*</span
            >
          </label>
          <InputText
            fluid
            id="username"
            type="username"
            placeholder="example"
            class="dark:bg-red-500"
            v-model="validateForm.username.$model"
            :invalid="validateForm.username.$error"
            :disabled="isPending"
            @input="() => (errorMessage = null)"
          ></InputText>
          <div
            class="flex items-center gap-1 pl-4 mt-1 text-danger-300"
            v-if="validateForm.username.$errors[0]"
          >
            <i class="pi pi-times" style="font-size: 12px"></i>
            <p class="text-xs">
              {{ validateForm.username.$errors[0].$message }}
            </p>
          </div>

          <div class="flex items-center gap-1 pl-4 mt-1 text-danger-300" v-if="errorMessage">
            <i class="pi pi-times" style="font-size: 12px"></i>
            <p class="text-xs">{{ errorMessage }}</p>
          </div>
        </div>

        <div class="w-full mb-8">
          <label for="password" class="block font-semibold mb-2 leading-[21px]"
            >Senha
            <span class="text-danger-300" v-if="validateForm.password.$errors[0] || errorMessage"
              >*</span
            ></label
          >
          <Password
            id="password"
            type="password"
            placeholder="●●●●●●●●"
            v-model="validateForm.password.$model"
            :invalid="validateForm.password.$error"
            :disabled="isPending"
            @input="() => (errorMessage = null)"
            toggle-mask
            fluid
            :feedback="false"
          />
          <div
            class="flex items-center gap-1 pl-4 mt-1 text-danger-300"
            v-if="validateForm.password.$errors[0]"
          >
            <i class="pi pi-times" style="font-size: 12px"></i>
            <p class="text-xs">
              {{ validateForm.password.$errors[0].$message }}
            </p>
          </div>

          <div class="flex items-center gap-1 pl-4 mt-1 text-danger-300" v-if="errorMessage">
            <i class="pi pi-times" style="font-size: 12px"></i>
            <p class="text-xs">{{ errorMessage }}</p>
          </div>
        </div>

        <div class="flex justify-center gap-4 mb-8">
          <Checkbox v-model="keepLoggedIn" input-id="keepLoggedIn" binary />
          <label for="keepLoggedIn" class="cursor-pointer">Manter-me logado</label>
        </div>

        <Button type="submit" rounded label="Entrar" fluid />
      </form>

      <RouterLink to="esqueceu-a-senha">
        <Button class="underline w-fit" link label="Esqueceu a senha?" />
      </RouterLink>

      <div class="flex flex-col w-full items-center justify-center mb-4 max-md:hidden">
        <Divider class="max-w-[80%]">
          <p class="text-xs text-neutral-500">Baixe nosso app</p>
        </Divider>

        <div class="flex w-full gap-4">
          <Button
            severity="secondary"
            rounded
            fluid
            label="Google Play"
            icon="pi pi-android"
            icon-class="text-neutral-600 dark:text-neutral-400"
          />
          <Button
            severity="secondary"
            rounded
            fluid
            label="Apple Store"
            icon="pi pi-apple"
            icon-class="text-neutral-600 dark:text-neutral-400"
          />
        </div>
      </div>

      <Divider class="max-w-[80%]">
        <p class="text-xs text-neutral-500">Ou siga-nos nas redes sociais</p>
      </Divider>

      <div class="flex gap-8 pb-10 mt-1">
        <a href="https://www.instagram.com/webjasper/" target="_blank" rel="noopener noreferrer">
          <InstagramIcon height="32.5" class="fill-neutral-600 dark:fill-neutral-400" />
        </a>
        <a
          href="https://www.linkedin.com/company/web-jasper/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <LinkedinIcon height="32.5" class="fill-neutral-600 dark:fill-neutral-400" />
        </a>

        <a href="https://www.facebook.com/webjasper" target="_blank" rel="noopener noreferrer">
          <FacebookIcon height="32.5" class="fill-neutral-600 dark:fill-neutral-400" />
        </a>
      </div>
    </div>
  </div>
</template>
