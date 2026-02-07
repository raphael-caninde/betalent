<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'

import { useGetDownloadTemplate } from '@/app/planograms/image-bank/model/hooks/use-get-model-download'
import { useUploadImageBankFile } from '@/app/planograms/image-bank/model/hooks/use-upload-image-bank-file'
import { useImageBankStore } from '@/core/stores/image-bank-store'

const { imageBankUploadedFile } = storeToRefs(useImageBankStore())
const { data: downloadTemplate } = useGetDownloadTemplate()
const { mutateAsync: uploadImageBankFile } = useUploadImageBankFile()

const downloadUrl = computed(() => {
  return downloadTemplate.value?.url
})

interface FileSelectEvent {
  files: File[]
}

const src = ref<string | null>(null)
const fileBody = ref<File>()
function onFileSelect(event: FileSelectEvent) {
  const file = event.files[0]
  const reader = new FileReader()

  if (!file) return

  fileBody.value = file

  reader.onload = async (e) => {
    if (e.target?.result) {
      src.value = e.target.result as string
    }
  }

  reader.readAsDataURL(file)
}

async function handleUploadImageBankFile() {
  if (!fileBody.value) return
  const imageBank = await uploadImageBankFile({ file: fileBody.value })
  imageBankUploadedFile.value = imageBank.data
}

function deleteFile() {
  fileBody.value = undefined
}
</script>
<template>
  <Card unstyled class="bg-neutral-50 dark:bg-neutral-950 p-8 rounded-2xl">
    <template #title
      ><div class="font-bold text-neutral-600 dark:text-neutral-400">
        Enviar Planilha de Produtos
      </div></template
    >

    <template #content>
      <p class="m-0 text-neutral-500">
        Para enviar, o arquivo precisa estar conforme o padrão fornecido e salvo em
        <span class="text-neutral-600 font-bold">.xlsx</span><span class="text-danger-400">*</span>
      </p>
    </template>
    <template #footer
      ><div class="flex flex-col lg:flex-row justify-between pt-11 gap-8">
        <div class="flex flex-col lg:flex-row gap-8">
          <a :href="downloadUrl"
            ><Button
              type="submit"
              class="!font-medium !rounded-full !w-full lg:w-48 h-12 lg:h-9 !text-primary-500 border-[1px] !border-primary-500 md:!text-nowrap !bg-transparent"
              label=" Baixar Padrão"
              icon="pi pi-download"
              icon-pos="right"
          /></a>

          <div>
            <div
              class="relative w-full h-full card flex flex-col items-center justify-center"
              v-if="!fileBody?.name"
            >
              <FileUpload
                unstyled
                mode="basic"
                customUpload
                @select="onFileSelect"
                auto
                class="absolute opacity-0 inset-0 w-full h-full"
                pt:input:class="hidden"
              />

              <Button
                unstyled
                type="submit"
                class="font-medium rounded-full w-full lg:w-48 h-12 lg:h-9 text-neutral-500 border-[1px] border-neutral-400 dark:border-neutral-500 md:text-nowrap"
              >
                <i class="pi pi-file-arrow-up"></i>
                Anexar Arquivo
              </Button>
            </div>
            <div class="flex items-center gap-5" v-else>
              {{ fileBody?.name }}

              <Button unstyled icon="pi pi-times" @click="deleteFile" />
            </div>
          </div>
        </div>

        <Button
          rounded
          type="submit"
          label="Enviar"
          class="font-medium !border-none rounded-full w-full lg:w-64 h-12 lg:h-9 text-neutral-400 dark:text-neutral-950 dark:!bg-neutral-700 dark:border-none hover:bg-primary-700 md:text-nowrap"
          @click="handleUploadImageBankFile"
        />
      </div>
    </template>
  </Card>
</template>
