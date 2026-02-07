<script setup lang="tsx">
const showFileAttachment = defineModel<boolean>('showFileAttachment')
</script>

<template>
  <div class="bg-neutral-50 dark:bg-neutral-950 w-full h-fit p-4 rounded-xl relative">
    <Button class="absolute right-4 top-4" unstyled @click="showFileAttachment = false">
      <i class="pi pi-times" />
    </Button>

    <div class="flex flex-col gap-4 mb11">
      <p class="font-bold text-neutral-600">Enviar Dados do Mercadológico</p>

      <p class="text-neutral-500">
        Para enviar, o arquivo precisa estar conforme o padrão fornecido e salvo em
        <span class="text-neutral-600 font-semibold dark:text-neutral-400"
          >.xlsx<span class="text-danger-500">*</span></span
        >
      </p>
    </div>
    <div class="flex flex-col xl:flex-row mt-11 justify-between">
      <div class="flex flex-col gap-5 xl:flex-row xl:gap-8">
        <Button
          label="Baixar Padrão"
          class="!rounded-full !px-8 !py-2 !text-neutral-400 disabled:!border-neutral-200 dark:disabled:!border-neutral-800 dark:!text-neutral-600"
          outlined
          icon="pi pi-download"
          icon-pos="right"
          disabled
        />

        <FileUpload
          ref="fileUpload"
          mode="basic"
          accept=".xlsx"
          choose-icon="pi pi-file-arrow-up"
          choose-label="Anexar Arquivo"
          disabled
          class="!rounded-full w-full !px-8 !py-2 xl:w-fit !text-neutral-400 disabled:!border-neutral-200 dark:disabled:!border-neutral-800 dark:!text-neutral-600 !bg-transparent"
        />
      </div>

      <div>
        <Button
          label="Gerar"
          fluid
          disabled
          class="!rounded-full !px-[100px] !py-2 mt-8 xl:mt-0 !border-none disabled:bg-neutral-200 disabled:text-neutral-400 disabled:dark:bg-neutral-800 disabled:dark:text-neutral-600"
        />
      </div>
    </div>
  </div>
</template>
