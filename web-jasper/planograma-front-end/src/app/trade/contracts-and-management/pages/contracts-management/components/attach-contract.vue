<script setup lang="ts">
import { ClFileUpload } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import BottomBar from '@/core/components/bottom-bar.vue'
import TopSectionTrade from '@/core/components/top-section-trade.vue'
import { useContractManagementModals } from '@/core/stores/contract-management-store'
import { useRetailMediaStore } from '@/core/stores/retail-media-store'

import { ContractHooks } from '../../../model/hooks/contracts-management-hooks'
import SendToSignatureModal from './send-to-signature-modal.vue'

const { contractNegotiationId, contractNegotiationType } = storeToRefs(useRetailMediaStore())
const { selectedContractId } = storeToRefs(useContractManagementModals())

const { mutateAsync: createContract } = ContractHooks.tenant.useCreateContract()
const { data: me } = useGetMe()

const sendToSignatureModal = ref(false)
const contractId = ref<number>()

const router = useRouter()
const uploader = ref()

function openFileDialog() {
  uploader.value?.choose()
}

interface FileSelectEvent {
  files: File[]
}
const src = ref<string>()
const fileBody = ref<File>()
const contractTitle = ref('Novo Contrato PDF')

function onFileSelect(event: FileSelectEvent) {
  const file = event.files[0]

  if (!file) return

  fileBody.value = file
  src.value = URL.createObjectURL(file)

  if (!contractTitle.value || contractTitle.value === 'Novo Contrato PDF') {
    contractTitle.value = file.name.replace(/\.[^/.]+$/, '')
  }
}

const contract = ref({
  buyer: me.value?.name,
  contract: '<p>PDF</p>',
  name: 'Novo Contrato PDF',
  type: 'pdf',
  is_pdf: true
})

async function handleCreateContract() {
  if (!fileBody.value) return

  contract.value.name = contractTitle.value.trim()

  let contractPayload

  if (contractNegotiationId.value && contractNegotiationType.value) {
    contractPayload = {
      ...contract.value,
      negotiation_id: contractNegotiationId.value,
      negotiation_type: contractNegotiationType.value
    }
  } else {
    contractPayload = contract.value
  }

  await createContract({ ...contractPayload, file: fileBody.value })
  router.push('/trade/gerenciar-contratos')
  contractNegotiationId.value = null
  contractNegotiationType.value = null
}

async function handleSendToSignature() {
  if (!fileBody.value) return

  contract.value.name = contractTitle.value.trim()

  let contractPayload

  if (contractNegotiationId.value && contractNegotiationType.value) {
    contractPayload = {
      ...contract.value,
      negotiation_id: contractNegotiationId.value,
      negotiation_type: contractNegotiationType.value
    }
  } else {
    contractPayload = contract.value
  }

  try {
    const response = await createContract({ ...contractPayload, file: fileBody.value })
    selectedContractId.value = response?.id

    if (selectedContractId) {
      sendToSignatureModal.value = true
    } else {
      console.error('Falha ao obter o ID do contrato criado.')
    }
  } catch (error) {
    console.error('Erro ao criar o contrato:', error)
  } finally {
    contractNegotiationId.value = null
    contractNegotiationType.value = null
  }
}
</script>

<template>
  <Button @click="() => router.back()" link label="Voltar" icon="pi pi-arrow-left" />
  <TopSectionTrade title="Gerenciar Contratos" subtitle="Contratos e Gerenciamento" />

  <div class="bg-neutral-50 dark:bg-neutral-950 p-6 rounded-xl mb-4">
    <div class="flex flex-col gap-2">
      <label
        for="contract-title"
        class="text-sm font-medium text-neutral-700 dark:text-neutral-300"
      >
        Título do Contrato
      </label>
      <InputText
        id="contract-title"
        v-model="contractTitle"
        placeholder="Digite o título do contrato"
        class="w-full"
      />
    </div>
  </div>

  <div class="bg-neutral-50 dark:bg-neutral-950 p-6 rounded-xl">
    <FileUpload
      unstyled
      ref="uploader"
      name="files"
      auto
      dragDropSupport
      accept="application/pdf"
      customUpload
      @select="onFileSelect"
      pt:header:class="hidden"
      pt:input:class="hidden"
    >
      <template #empty>
        <div
          class="flex flex-col p-6 gap-2 items-center justify-center text-center text-gray-500 border-2 border-dashed border-gray-300"
        >
          <ClFileUpload
            class="!w-11 !h-11 text-neutral-300 dark:text-neutral-700 dark:bg-neutral-950"
          />
          <Button
            unstyled
            label="Anexar arquivo"
            @click="openFileDialog"
            type="button"
            icon="pi pi-file-arrow-up"
            class="px-4 py-2 border rounded-full text-sm font-medium text-neutral-500 hover:bg-gray-100 border-neutral-400 dark:border-neutral-500 flex items-center gap-2"
          />
          <p class="text-sm mt-2">ou solte o arquivo aqui</p>
        </div>
      </template>
    </FileUpload>
  </div>

  <div class="bg-neutral-50 dark:bg-neutral-950 p-6 rounded-xl mt-4 mb-20" v-if="src">
    <iframe :src="src" class="w-full h-[600px]" title="Visualizador PDF"></iframe>
  </div>

  <BottomBar class="!justify-end gap-4">
    <Button
      class="!border-2 max-w-[220px] w-full h-12"
      outlined
      label="Salvar"
      rounded
      @click="handleCreateContract"
    />

    <Button
      rounded
      class="h-12 whitespace-normal break-words sm:whitespace-nowrap sm:break-normal"
      label="Salvar e enviar para assinatura"
      @click="() => handleSendToSignature()"
    />
  </BottomBar>

  <SendToSignatureModal
    v-model:sendToSignatureModal="sendToSignatureModal"
    v-model:contractId="contractId"
  />
</template>
