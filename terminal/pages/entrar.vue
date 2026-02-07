<script setup lang="ts">
import { definePageMeta } from '#imports'
import { authClient } from '@/lib/auth'
import { toast } from 'vue-sonner'
import { ref } from 'vue'

import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { createEmployeeSchema } from '~/utils/schemas/employee-schema'
import { z } from 'zod'
import type { GetWorkspacesResponse } from '~/types/workspace'

definePageMeta({
  layout: false,
})

const loginSchema = createEmployeeSchema.pick({ email: true }).extend({
  password: z.string().min(1, { message: 'A senha é obrigatória' }),
})

const { handleSubmit } = useForm<z.infer<typeof loginSchema>>({
  validationSchema: toTypedSchema(loginSchema),
})

const isLoading = ref(false)

const onSubmit = handleSubmit(async (values) => {
  isLoading.value = true

  await authClient.signIn.email(
    {
      email: values.email,
      password: values.password,
    },
    {
      onRequest() {},
      async onSuccess() {
        try {
          const response = await $fetch<GetWorkspacesResponse>('/api/users/workspaces')
          const workspaces = Array.isArray(response.data) ? response.data : []

          if (workspaces.length === 1) {
            const only = workspaces[0]
            toast.success('Login realizado com sucesso!', {
              description: `Redirecionando para o terminal ${only.name}`,
            })
            navigateTo(`/${only.slug}/servicos`)
            return
          } else {
            toast.success('Login realizado com sucesso!', {
              description: 'Selecione o terminal que deseja acessar.',
            })
            navigateTo('/selecione-terminal')
            return
          }
        } catch (err) {
          console.error('Erro ao buscar terminais:', err)
          toast.error('Erro ao verificar seus terminais', {
            description: 'Tente novamente em alguns instantes.',
          })
          navigateTo('/selecione-terminal')
        }
      },
      onError(ctx) {
        toast.error('Erro ao fazer login', {
          description: `Ocorreu um erro ao tentar fazer login: ${ctx.error.message}`,
        })
      },
    },
  )

  isLoading.value = false
})
</script>

<template>
  <div class="grid min-h-svh lg:grid-cols-2">
    <div class="flex flex-col gap-4 p-6 md:p-10">
      <div class="flex flex-1 items-center justify-center">
        <div class="w-full max-w-xs">
          <form class="flex flex-col gap-6" @submit="onSubmit">
            <div class="flex flex-col items-center gap-2 text-center">
              <h1 class="text-2xl font-bold">Login</h1>
              <p class="text-muted-foreground text-sm text-balance">Digite seu email abaixo para fazer login</p>
            </div>
            <div class="grid gap-6">
              <div class="grid gap-2">
                <UiFormField v-slot="{ componentField }" name="email">
                  <UiFormItem>
                    <UiFormLabel>Email</UiFormLabel>
                    <UiFormControl>
                      <UiInput type="text" placeholder="maria@example.com" v-bind="componentField" />
                    </UiFormControl>
                    <UiFormMessage />
                  </UiFormItem>
                </UiFormField>
              </div>
              <div class="grid gap-2">
                <div class="grid gap-2">
                  <UiFormField v-slot="{ componentField }" name="password">
                    <UiFormItem>
                      <div class="flex items-center justify-between">
                        <UiFormLabel>Senha</UiFormLabel>
                        <a href="#" class="ml-auto text-sm underline-offset-4 hover:underline"> Esqueceu sua senha? </a>
                      </div>
                      <UiFormControl>
                        <UiInput type="password" placeholder="********" v-bind="componentField" />
                      </UiFormControl>
                      <UiFormMessage />
                    </UiFormItem>
                  </UiFormField>
                </div>
              </div>
              <UiButton type="submit" class="w-full" :disabled="isLoading">
                <span
                  v-if="isLoading"
                  class="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent align-middle"
                ></span>
                Entrar
              </UiButton>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div class="bg-muted relative hidden lg:block">
      <img
        src="https://granelquimicarg.com.br/odfjell/assets/images/bg-odfjell.jpg"
        alt="Background"
        class="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
      />
    </div>
  </div>
</template>
