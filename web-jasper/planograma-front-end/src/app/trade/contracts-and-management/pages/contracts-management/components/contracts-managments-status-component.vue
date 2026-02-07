<script setup lang="tsx">
const status = defineModel('status')
defineProps<{
  type: string
}>()
</script>

<template>
  <div
    v-if="status === 'pending_signature' && type === 'table'"
    class="bg-warning-500 bg-opacity-20 text-warning-500 font-semibold w-[240px] rounded-full h-[30px] flex items-center justify-center"
  >
    AGUARDANDO ASSINATURA
  </div>

  <div
    v-if="status === 'pending_signature' && type === 'block'"
    class="bg-warning-500 bg-opacity-20 text-xs text-warning-500 font-semibold px-2 rounded-full"
  >
    Aguardando Assinatura
  </div>

  <div
    v-if="status === 'signed' && type === 'table'"
    class="bg-success-500 bg-opacity-20 text-success-500 font-semibold w-[240px] rounded-full h-[30px] flex items-center justify-center"
  >
    ASSINADO
  </div>

  <div
    v-if="status === 'signed' && type === 'block'"
    class="bg-success-500 bg-opacity-20 text-success-500 text-xs font-semibold px-2 rounded-full"
  >
    Assinado
  </div>

  <div
    v-if="status === 'not_sent' && type === 'table'"
    class="bg-danger-400 bg-opacity-20 text-danger-400 font-semibold w-[240px] rounded-full h-[30px] flex items-center justify-center"
  >
    NÃO ENVIADO
  </div>

  <div
    v-if="status === 'not_sent' && type === 'block'"
    class="bg-danger-400 bg-opacity-20 text-danger-400 font-semibold text-xs rounded-full px-2"
  >
    Não Enviado
  </div>

  <div
    v-if="status === 'draft' && type === 'table'"
    class="bg-orange-500 bg-opacity-20 text-orange-500 font-semibold w-[240px] rounded-full h-[30px] flex items-center justify-center"
  >
    RASCUNHO
  </div>

  <div
    v-if="status === 'draft' && type === 'block'"
    class="bg-orange-500 bg-opacity-20 text-orange-500 font-semibold rounded-full text-xs"
  >
    Rascunho
  </div>
</template>

<!-- 
Status do contrato:
`not_send`: NÃO ENVIADO
`draft`: RASCUNHO
`pending_signature`: AGUARDANDO ASSINATURA
`signed`: ASSINADO -->
