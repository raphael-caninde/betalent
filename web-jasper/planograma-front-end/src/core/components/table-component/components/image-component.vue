<script setup lang="tsx">
import { ref } from 'vue'

import ModalComponent from '../../news/modal-component.vue'

const ean = defineModel<any>()
const specificField = defineModel<any>('specificField')
const classProps = defineModel<string>('classProps')
const url =
  specificField.value || `https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${ean.value}`

const imageModal = ref(false)
</script>

<template>
  <Button
    unstyled
    @click="imageModal = true"
    class="w-[50px] h-[50px] !max-w-[200px] !max-h-[200px]"
    :class="classProps"
  >
    <img :src="url" class="w-full h-full" alt="store" />
  </Button>

  <ModalComponent v-model:visible="imageModal" header="Imagem Anexada">
    <div class="w-full h-full flex justify-center">
      <div class="h-[600px] lg:h-[600px]">
        <img class="w-full h-full object-contain" :src="url" :class="classProps" alt="store" />
      </div>
    </div>
  </ModalComponent>
</template>
