<script setup lang="ts">
defineNuxtRouteMiddleware((to) => {
  throw createError({
    statusCode: 404,
    statusMessage: `Página não encontrada: ${to.fullPath}`,
    fatal: true,
  })
})
</script>

<template>
  <div></div>
</template>
