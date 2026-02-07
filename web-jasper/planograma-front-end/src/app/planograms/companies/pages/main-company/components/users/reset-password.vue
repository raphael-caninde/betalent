<script setup lang="tsx">
import useVuelidate from '@vuelidate/core'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'

import { IdentityValidators } from '@/app/planograms/identity/model/validators'
import AppLoading from '@/core/components/app-loading.vue'
import FormInputText from '@/core/components/news/form-input-text.vue'
import ModalComponent from '@/core/components/news/modal-component.vue'
import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { Validators } from '@/core/model/validators'
import { useCompaniesStore } from '@/core/stores/companies-store'
import { UsersHooksFactory } from '@/infra/hooks/HTTP/planograms/users-hooks'

const { resetPasswordModal, userSelected } = storeToRefs(useCompaniesStore.Users())

const formState = ref({
  newPassword: '',
  confirmNewPassword: ''
})

const rules = computed(() => ({
  newPassword: {
    required: Validators.required('Nova senha é necessária'),
    minLength: IdentityValidators.passwordMinLength
  },
  confirmNewPassword: {
    required: Validators.required('Confirmação de nova senha é necessária'),
    minLength: IdentityValidators.passwordMinLength,
    sameAsNewPassword: IdentityValidators.sameAs(formState.value.newPassword)
  }
}))
const validateForm = useVuelidate(rules, formState)

const { useUpdatePassword } = UsersHooksFactory()

const { mutateAsync: updateUserPassword, isPending } = useUpdatePassword()

const { error: errorToast } = useWebjasperToast()
async function onSubmit(e: Event) {
  e.preventDefault()
  try {
    const valid = await validateForm.value.$validate()
    if (!valid || !userSelected.value?.id) return
    await updateUserPassword({
      userId: userSelected.value?.id,
      password: formState.value.newPassword
    })
    resetPasswordModal.value = false
  } catch (error) {
    const messageError = getErrorFromAxios(error)
    errorToast(messageError)
    resetPasswordModal.value = false
  }
}

function handleClose() {
  formState.value = {
    newPassword: '',
    confirmNewPassword: ''
  }
  validateForm.value.$reset()
}
</script>

<template>
  <ModalComponent
    v-model:visible="resetPasswordModal"
    header="Redefinir Senha"
    type="small"
    :hide="handleClose"
  >
    <form @submit="onSubmit" v-if="!isPending" class="flex flex-col gap-4">
      <FormInputText
        label="Nova Senha"
        placeholder="Digite a senha..."
        type="password"
        v-model="validateForm.newPassword.$model"
        :error-message="validateForm?.newPassword?.$errors[0]?.$message?.toString()"
      />

      <FormInputText
        label="Confirmar Nova Senha"
        placeholder="Digite a senha..."
        type="password"
        v-model="validateForm.confirmNewPassword.$model"
        :error-message="validateForm?.confirmNewPassword?.$errors[0]?.$message?.toString()"
      />

      <div class="flex gap-8 h-10 mt-10">
        <Button
          label="Cancelar"
          @click="resetPasswordModal = false"
          class="!rounded-full w-full !bg-transparent textColor !border-neutral-500"
        />
        <Button label="Redefinir senha" class="!rounded-full w-full" type="submit" />
      </div>
    </form>
    <AppLoading class="!W-[280px] !h-[280px]" v-else />
  </ModalComponent>
</template>
