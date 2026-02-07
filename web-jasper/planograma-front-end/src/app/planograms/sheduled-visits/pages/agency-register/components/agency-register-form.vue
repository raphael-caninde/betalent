<script setup lang="tsx">
import useVuelidate from '@vuelidate/core'
import { computed, ref } from 'vue'

import { useAgencyRegisterForm } from '@/app/planograms/sheduled-visits/model/hooks/use-agency-register-form'
import FormInputCnpj from '@/core/components/inputs/form-input-cnpj.vue'
import FormInputText from '@/core/components/news/form-input-text.vue'
import ModalComponent from '@/core/components/news/modal-component.vue'
//
import { Validators } from '@/core/model/validators'

const formState = ref({
  cnpj: '',
  name: '',
  businessName: '',
  email: ''
})

const rules = computed(() => ({
  email: {
    required: Validators.required('Email é obrigatório'),
    email: Validators.email('Digite um email válido')
  },
  businessName: {
    required: Validators.required('Nome Fantasia é obrigatório'),
    string: Validators.string('')
  },
  name: {
    required: Validators.required('Razão Social é obrigatório')
  },
  cnpj: {
    required: Validators.required('CNPJ é obrigatório'),
    minLength: Validators.minLength(14, 'CNPJ Inválido')
  }
}))

const validateForm = useVuelidate(rules, formState)

const { mutateAsync: agencyRegisterForm } = useAgencyRegisterForm()

const isVisibleAgencyRegister = defineModel<boolean>()

const onSubmit = async (e: Event) => {
  e.preventDefault()

  const valid = await validateForm.value.$validate()
  if (!valid) return

  agencyRegisterForm(formState.value)
  closeDialog()
}

function closeDialog() {
  isVisibleAgencyRegister.value = false
  formState.value = { cnpj: '', name: '', businessName: '', email: '' }
  validateForm.value.$reset()
}
</script>

<template>
  <ModalComponent header="CADASTRAR AGÊNCIA" v-model:visible="isVisibleAgencyRegister">
    <form
      id="agencyForm"
      @submit="onSubmit"
      class="w-full grid grid-cols-1 md:grid-cols-2 md:gap-x-8"
    >
      <FormInputCnpj
        label="CNPJ"
        placeholder="00.000.000/0000-00"
        v-model="validateForm.cnpj.$model"
        :invalid="validateForm.cnpj.$error"
        :errorMessage="validateForm.cnpj.$errors[0]?.$message"
      />

      <FormInputText
        label="Razão Social"
        placeholder="Razão Social"
        v-model="validateForm.name.$model"
        :invalid="validateForm.name.$error"
        :errorMessage="validateForm.name.$errors[0]?.$message"
      />

      <FormInputText
        label="Nome Fantasia"
        placeholder="Nome Fantasia"
        v-model="validateForm.businessName.$model"
        :invalid="validateForm.businessName.$error"
        :error-message="validateForm.businessName.$errors[0]?.$message"
      />

      <FormInputText
        label="Email"
        v-model="validateForm.email.$model"
        :invalid="validateForm.email.$error"
        placeholder="hello@exemple.com"
        :error-message="validateForm.email.$errors[0]?.$message"
      />
    </form>

    <template #footer>
      <div class="flex gap-8 w-full justify-end">
        <Button
          severity="secondary"
          @click="closeDialog"
          rounded
          label="Cancelar"
          class="w-full lg:w-[240px] !h-12"
        />

        <Button
          form="agencyForm"
          type="submit"
          class="w-full lg:w-[240px] h-12"
          rounded
          label="Cadastrar"
        />
      </div>
    </template>
  </ModalComponent>
</template>
