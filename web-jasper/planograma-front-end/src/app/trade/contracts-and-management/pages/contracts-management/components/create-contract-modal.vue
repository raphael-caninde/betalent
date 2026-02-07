<script setup lang="tsx">
import { ClFileUpload } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import TemplatePdfContract from '@/assets/images/template-pdf-contract.png'
import ModalComponent from '@/core/components/news/modal-component.vue'
import { useContractManagementModals } from '@/core/stores/contract-management-store'
import { useRetailMediaStore } from '@/core/stores/retail-media-store'

import { ContractHooks } from '../../../model/hooks/contracts-management-hooks'
import ContractsDeleteModal from './contracts-delete-modal.vue'

const { createContractModal, selectedContractId } = storeToRefs(useContractManagementModals())
const { contractNegotiationId, contractNegotiationType } = storeToRefs(useRetailMediaStore())
const { deleteContractModal } = storeToRefs(useContractManagementModals())

const { data: me } = useGetMe()

const router = useRouter()

const params = computed(() => {
  return {
    type: 'template',
    paginate: false
  }
})

const { data: contracts } = ContractHooks.tenant.useGetContract(params)

const menu = ref()

const menuItems = ref([
  {
    label: 'Abrir',
    command: () => {
      router.push(`/trade/contrato/${selectedContractId.value}`)
    }
  },
  {
    label: 'Renomear',
    command: () => {
      router.push(`/trade/contrato/${selectedContractId.value}`)
    }
  },
  {
    label: 'Excluir',
    command: () => {
      deleteContractModal.value = true
    }
  }
])

const toggleMenu = (event: Event, contractId: number) => {
  if (menu.value) {
    selectedContractId.value = contractId
    menu.value.toggle(event)
  }
}

const contract = ref({
  buyer: me.value?.name,
  contract: '<p>Digite seu contrato aqui</p>',
  name: 'Novo Contrato',
  type: 'text'
})

const { mutateAsync: createContract } = ContractHooks.tenant.useCreateContract()

async function handleCreateContract() {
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

  const { id } = await createContract(contractPayload)

  createContractModal.value = false
  router.push(`/trade/contrato/${id}`)
  contractNegotiationId.value = null
  contractNegotiationType.value = null
}

function handleAttachContract() {
  router.push('/trade/anexar-contrato')
  createContractModal.value = false
}

const createContractFromTemplate = async (templateId: number) => {
  try {
    const template = contracts.value?.data.find((t) => t.id === templateId)

    const contractPayload = {
      name: `Novo ${template?.name || 'Contrato'}`,
      type: 'text',
      is_pdf: false,
      buyer: me.value?.name,
      contract: template?.contract || '<p>Edite seu contrato aqui</p>',
      ...(contractNegotiationId.value &&
        contractNegotiationType.value && {
          negotiation_id: contractNegotiationId.value,
          negotiation_type: contractNegotiationType.value
        })
    }

    const { id } = await createContract(contractPayload)
    router.push(`/trade/contrato/${id}`)
  } catch (error) {
    console.error('Erro ao criar contrato:', error)
  }
}
</script>
<template>
  <Button
    @click="createContractModal = true"
    icon="pi pi-plus"
    class="!fixed bottom-8 right-8"
    rounded
  />
  <ModalComponent v-model:visible="createContractModal" header="MODELOS">
    <template #header>
      <div
        class="w-full text-neutral-700 dark:text-neutral-300 text-2xl font-bold flex items-center justify-center"
      >
        MODELOS
      </div>
    </template>
    <div class="max-w-screen-lg w-full mx-auto px-4">
      <div class="overflow-x-auto scroll-smooth scrollbar-none">
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          <button @click="handleAttachContract">
            <div
              class="w-full p-4 pb-0 rounded-xl border border-neutral-200 dark:border-neutral-800 h-full"
            >
              <div
                class="w-full h-[220px] flex items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-800 border-dashed"
              >
                <ClFileUpload class="!w-11 !h-11 text-neutral-300 dark:text-neutral-700" />
              </div>
              <p class="mt-5 mb-7 font-semibold">Anexar documento</p>
            </div>
          </button>

          <button @click="handleCreateContract">
            <div
              class="w-full p-4 pb-0 rounded-xl border border-neutral-200 dark:border-neutral-800"
            >
              <div
                class="w-full h-[220px] flex items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-800 border-dashed"
              >
                <i class="pi pi-plus-circle !text-[36px] text-neutral-300 dark:text-neutral-700" />
              </div>
              <p class="mt-5 mb-7 font-semibold">Novo documento em branco</p>
            </div>
          </button>

          <div
            class="w-full flex gap-10 justify-center items-center p-4 border border-neutral-200 dark:border-neutral-800 rounded-lg cursor-pointer transition-colors"
            v-for="(item, index) in contracts?.data"
            :key="index"
            @click="createContractFromTemplate(item.id)"
          >
            <div class="flex flex-col">
              <div class="h-[220px] flex-grow">
                <img
                  alt="Template de contrato"
                  class="w-full h-full object-contain"
                  :src="TemplatePdfContract"
                />
              </div>
              <div class="flex justify-between items-center mb-2 border-t border-neutral-200 pt-2">
                <span class="font-medium truncate max-w-[140px]" :title="item.name">
                  {{ item.name }}
                </span>
                <Button
                  icon="pi pi-ellipsis-v"
                  class="p-button-text p-button-rounded text-neutral-950 dark:!text-neutral-50"
                  @click.stop="toggleMenu($event, item.id)"
                  aria-haspopup="true"
                  aria-controls="options_menu"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </ModalComponent>
  <Menu id="options_menu" ref="menu" :model="menuItems" :popup="true" class="w-[200px]" />

  <ContractsDeleteModal
    v-model:deleteContractModal="deleteContractModal"
    v-model:contractId="selectedContractId"
  />
</template>
