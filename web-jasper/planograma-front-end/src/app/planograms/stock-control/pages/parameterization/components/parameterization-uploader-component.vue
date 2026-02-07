<script setup lang="tsx">
import MageImageUploadIcon from '@/core/components/icons/mage-image-upload-icon.vue'
</script>

<template>
  <div class="bg-neutral-50 dark:bg-neutral-950 p-8 rounded-xl">
    <div>
      <h6 class="text-neutral-600 font-bold dark:text-neutral-400 mb-4">
        Enviar Tabela de Profundidade
      </h6>
      <p class="text-neutral-500">
        Para enviar, o arquivo precisa estar conforme o padrão fornecido e salvo em
        <span class="text-neutral-600 font-semibold dark:text-neutral-400"
          >.xlsx<span class="text-danger-500">*</span></span
        >
      </p>
    </div>

    <div class="flex flex-col xl:flex-row mt-11 justify-between">
      <div class="flex flex-col gap-5 xl:flex-row xl:gap-8 w-1/2">
        <Button
          label="Baixar Padrão"
          class="!rounded-full !max-w-[260px] !w-full !h-10 !border-orange-500"
          outlined
          icon="pi pi-download"
          icon-pos="right"
        />

        <div class="h-10 w-full !max-w-[260px] rounded-full relative">
          <FileUpload
            mode="basic"
            accept="image/*"
            auto
            customUpload
            severity="secondary"
            class="!absolute opacity-0 inset-0 h-10 w-[180px] !rounded-full mx-auto"
          />
          <div
            class="flex gap-2 items-center justify-center h-10 !w-full rounded-full border !border-neutral-500 !text-neutral-500"
          >
            <MageImageUploadIcon class="!text-lg" />
            <p>Anexar Arquivo</p>
          </div>
        </div>
      </div>

      <div>
        <Button
          label="Enviar"
          fluid
          class="!rounded-full !px-[100px] !py-2 mt-8 xl:mt-0 !border-none disabled:bg-neutral-200 disabled:text-neutral-400 disabled:dark:bg-neutral-800 disabled:dark:text-neutral-600"
        />
      </div>
    </div>
  </div>
</template>
