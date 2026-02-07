<script setup lang="tsx">
import useVuelidate from '@vuelidate/core'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import { Validators } from '@/core/model/validators'

import { useCommentPublicPlanogram } from '../../model/use-comment-public-planogram'

const route = useRoute()
const tenantId = ref(route.query.tenant_id as string)
const planogramId = ref(route.query.planogram_id as string)
const storeId = ref(route.query.store_id as string)

const isVisibleCommentModal = defineModel<boolean>('isVisibleCommentModal')

const formState = ref({
  name: '',
  phoneNumber: '',
  email: '',
  title: '',
  comment: ''
})

const rules = computed(() => ({
  name: {
    required: Validators.required('Nome é obrigatório')
  },
  phoneNumber: {
    required: Validators.required('Telefone é obrigatório')
  },
  email: {
    required: Validators.required('Email é obrigatório'),
    email: Validators.email('Digite um email válido')
  },
  title: {
    required: Validators.required('Título do comentário é obrigatório')
  },
  comment: {
    required: Validators.required('Comentário é obrigatório')
  }
}))

const validateForm = useVuelidate(rules, formState)

const { mutateAsync: commentPlanogram } = useCommentPublicPlanogram()

const onSubmit = async (e: Event) => {
  e.preventDefault()
  try {
    const valid = await validateForm.value.$validate()
    if (!valid) return
    const body = {
      ...formState.value,
      tenantId: tenantId.value,
      storeId: storeId.value,
      planogramId: planogramId.value
    }
    await commentPlanogram(body)
    isVisibleCommentModal.value = false
  } catch (error) {
    console.log(error)
  }
}

function clearData() {
  formState.value = {
    name: '',
    phoneNumber: '',
    email: '',
    title: '',
    comment: ''
  }
  validateForm.value.$reset()
}
</script>

<template>
  <Dialog
    modal
    v-model:visible="isVisibleCommentModal"
    @hide="clearData"
    class="h-dvh w-ful lg:h-fit lg:max-w-[1200px] bg-neutral-50 dark:bg-neutral-950 border-[1px] border-neutral-100 dark:border-neutral-900 dark:text-white text-black md:rounded-xl flex flex-col !rounded-xl"
  >
    <template #header>
      <div class="w-full font-bold text-lg dark:text-neutral-400">Enviar Comentário</div>
    </template>

    <form @submit="onSubmit" class="flex flex-wrap items-center mt-5 lg:mt-0">
      <div class="w-full grid md:grid-cols-2 xl:grid-cols-4 gap-8 mb-8">
        <div class="flex flex-col min-w-64">
          <label for="name" class="dark:text-neutral-50 text-nowrap">Nome</label>
          <InputText
            fluid
            id="name"
            type="text"
            placeholder="Nome do responsável"
            class="h-9 mt-2 !rounded-lg"
            v-model="validateForm.name.$model"
            :invalid="validateForm.name.$error"
          />
        </div>

        <div class="flex flex-col min-w-64">
          <label for="phone" class="dark:text-neutral-50 text-nowrap">Telefone</label>
          <InputMask
            fluid
            id="phone"
            type="tel"
            class="h-9 mt-2 !rounded-lg"
            mask="(99) 99999-9999"
            placeholder="(99) 99999-9999"
            v-model="validateForm.phoneNumber.$model"
            :invalid="validateForm.phoneNumber.$error"
          />
        </div>

        <div class="flex flex-col min-w-64">
          <label for="email" class="dark:text-neutral-50 text-nowrap">Email</label>
          <InputText
            fluid
            id="email"
            type="email"
            placeholder="hello@example.com"
            class="h-9 mt-2 !rounded-lg"
            v-model="validateForm.email.$model"
            :invalid="validateForm.email.$error"
          />
        </div>

        <div class="flex flex-col min-w-64">
          <label for="commentTitle" class="dark:text-neutral-50 text-nowrap"
            >Título do Comentário</label
          >
          <InputText
            fluid
            id="commentTitle"
            type="text"
            class="h-9 mt-2 !rounded-lg"
            placeholder="Título do comentário"
            v-model="validateForm.title.$model"
            :invalid="validateForm.title.$error"
          />
        </div>

        <div class="flex flex-col min-w-64">
          <label for="comment" class="dark:text-neutral-50 text-nowrap">Comentário</label>
          <InputText
            fluid
            id="comment"
            type="text"
            class="h-9 mt-2 !rounded-lg"
            placeholder="Descreva o seu comentário aqui"
            v-model="validateForm.comment.$model"
            :invalid="validateForm.comment.$error"
          />
        </div>
      </div>

      <div class="flex gap-8 ml-auto">
        <Button
          class="!rounded-full w-[200px] !h-9 bg-neutral-600 dark:!bg-neutral-800 !border-none dark:!text-white"
          label="Cancelar"
          @click="isVisibleCommentModal = false"
        />
        <Button class="!rounded-full w-[200px] !h-9" label="Enviar" type="submit" />
      </div>
    </form>
  </Dialog>
</template>
