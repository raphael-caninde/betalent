<script setup lang="ts">
import { debounce } from 'lodash'
import { storeToRefs } from 'pinia'
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import BottomBar from '@/core/components/bottom-bar.vue'
import TopSectionTrade from '@/core/components/top-section-trade.vue'
import { useContractManagementModals } from '@/core/stores/contract-management-store'

import { ContractHooks } from '../../../model/hooks/contracts-management-hooks'
import SendToSignatureModal from './send-to-signature-modal.vue'

const { selectedContractId } = storeToRefs(useContractManagementModals())

const route = useRoute()
const router = useRouter()

const menu = ref()

const isMobile = ref(window.innerWidth < 640)

const contractId = Number(route.params.id as string)
const contractName = ref()
const updatedContractName = ref()
const contractContent = ref()
const updatedContractContent = ref()
const sendToSignatureModal = ref(false)

const debounced = debounce(() => {
  updatedContractContent.value = contractContent.value
}, 5000)

const debouncedName = debounce(() => {
  updatedContractName.value = contractName.value
}, 3000)

const { data: contract } = ContractHooks.tenant.useGetSingleContract(contractId)
const { mutate: updateContract, isPending } = ContractHooks.tenant.useUpdateContract()
const { mutate: createContract } = ContractHooks.tenant.useCreateContract()

watch(
  contract,
  async () => {
    await nextTick()
    contractName.value = contract.value?.data.name
    if (contract.value?.data.type === 'pdf') return
    contractContent.value = contract.value?.data.contract
    waitForElement()
  },
  { immediate: true }
)

watch(updatedContractContent, () => {
  if (contractContent.value === contract.value?.data.contract) return
  updateContract({
    contractId: contractId,
    contractData: {
      contract: updatedContractContent.value
    }
  })
})

watch(updatedContractName, () => {
  if (contractName.value === contract.value?.data.name) return
  updateContract({
    contractId: contractId,
    contractData: {
      name: updatedContractName.value
    }
  })
})

watch(contractContent, () => {
  debounced()
})

watch(contractName, () => {
  debouncedName()
})

function waitForElement() {
  const interval = setInterval(() => {
    const el = document.querySelector('.ql-editor')
    if (el && contract.value?.data.contract && contract.value.data.type !== 'pdf') {
      clearInterval(interval)
      el.innerHTML = contract.value.data.contract
    }
  }, 1000)
}

function handleResize() {
  isMobile.value = window.innerWidth < 640
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  contractContent.value = undefined
  window.removeEventListener('resize', handleResize)
})

function handleSaveTemplate() {
  createContract({
    buyer: 'Teste',
    contract: updatedContractContent.value,
    name: contractName.value,
    type: 'template'
  })
}

const showSendEmailModal = ref(false)

function handleSendToSignature() {
  if (contractId) selectedContractId.value = contractId
  sendToSignatureModal.value = true
}

function handleViewPDF(url?: string) {
  window.open(url, '_blank')
}
</script>

<template>
  <Button
    @click="() => router.push('/trade/gerenciar-contratos')"
    link
    label="Voltar"
    icon="pi pi-arrow-left"
  />
  <TopSectionTrade title="Gerenciar Contratos" subtitle="Contratos e Gerenciamento" />

  <div v-if="contract?.data.type !== 'pdf'">
    <p v-if="isPending" class="text-center mb-2">Salvando...</p>
    <div class="bg-neutral-50 dark:bg-neutral-950 p-6 rounded-xl mb-4">
      <label for="name" class="dark:text-neutral-50 text-nowrap">Título do arquivo</label>
      <InputText
        fluid
        id="name"
        placeholder="Título do arquivo"
        type="text"
        class="h-9 mt-2 rounded-lg"
        v-model="contractName"
      />
    </div>
    <div class="bg-neutral-50 dark:bg-neutral-950 p-6 rounded-xl mb-20">
      <Editor v-model="contractContent" editorStyle="height: 320px" />
    </div>
  </div>

  <div class="bg-neutral-50 dark:bg-neutral-950 p-6 rounded-xl mt-4 mb-20" v-else>
    <p class="text-lg mb-4">Esse é um contrato em PDF clique no botão abaixo para visualizar:</p>
    <Button label="Visualizar PDF" @click="() => handleViewPDF(contract?.data.fileUrl)" />
  </div>

  <BottomBar>
    <div class="flex gap-4 ml-auto">
      <Button
        v-if="contract?.data.type !== 'pdf'"
        outlined
        rounded
        class="hidden md:block w-full max-w-[300px] h-12"
        label="Salvar como modelo"
        @click="handleSaveTemplate()"
      />

      <Button
        rounded
        label="Enviar para assinatura"
        class="w-full !max-w-[300px] h-12 text-nowrap px-4"
        @click="handleSendToSignature()"
      />
    </div>

    <Menu
      id="actions_menu"
      ref="menu"
      :model="[
        {
          label: 'Compartilhar',
          icon: 'pi pi-share-alt',
          command: () => (showSendEmailModal = true)
        },
        {
          label: 'Salvar como modelo',
          icon: 'pi pi-save',
          command: () => handleSaveTemplate()
        }
      ]"
      :popup="true"
    />
  </BottomBar>

  <SendToSignatureModal v-model:sendToSignatureModal="sendToSignatureModal" />
</template>
