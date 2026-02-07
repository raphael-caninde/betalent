<template>
  <client-only>
    <VueSignaturePad ref="signaturePadRef" :width="width" :height="height" :options="options" />
  </client-only>
</template>

<script setup lang="ts">
import VueSignaturePad from 'vue3-signature'

withDefaults(
  defineProps<{
    width?: string
    height?: string
    options?: object
  }>(),
  {
    width: '100%',
    height: '100%',
    options: () => ({
      penColor: '#000',
      backgroundColor: '#f5f5f5',
    }),
  },
)

const signaturePadRef = ref<InstanceType<typeof VueSignaturePad> | null>(null)

const clear = () => {
  signaturePadRef.value?.clear()
}

const undo = () => {
  signaturePadRef.value?.undo()
}

const save = () => {
  if (signaturePadRef.value?.isEmpty()) {
    return
  }

  const signatureData = signaturePadRef.value!.save('image/jpeg')
  return signatureData
}

defineExpose({
  clear,
  undo,
  save,
})
</script>

<style scoped>
:deep(canvas) {
  border: 1px dashed #ccc;
  border-radius: 8px;
}
</style>
