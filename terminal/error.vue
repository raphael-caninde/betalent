<script setup lang="ts">
import type { NuxtError } from '#app'
import { onMounted } from 'vue'

defineProps<{ error: NuxtError }>()

const route = useRoute()

const handleError = () => clearError({ redirect: '/terminal/servicos' })

onMounted(() => {
  setTimeout(handleError, 3000)
})
</script>

<template>
  <div class="grid min-h-screen place-items-center p-6">
    <div class="max-w-lg space-y-2 text-center">
      <h1 class="text-3xl font-bold">
        {{ 404 }}
      </h1>
      <p class="mt-2 opacity-80">
        Ocorreu um erro ao acessar a rota:
        <span class="font-mono font-semibold text-red-500">{{ route.fullPath }}</span>
      </p>
      <p class="mt-2 text-sm opacity-60">Você será redirecionado automaticamente em alguns segundos...</p>

      <UiButton class="mt-4" variant="outline" @click="handleError">Voltar para a página inicial</UiButton>
    </div>
  </div>
</template>
