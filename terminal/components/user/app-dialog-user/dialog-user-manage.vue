<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { toast } from 'vue-sonner'
import { watch } from 'vue'
import { useUserApi } from '~/composables/api/use-user-api'
import type { User } from '~/types/user'
import { updateUserSchema } from '~/utils/schemas/user-schema'
import { extractErrorMessage } from '~/composables/utils/user-error'
import { useRoleApi } from '~/composables/api/use-role-api'

const { updateUser } = useUserApi()

const props = defineProps<{
  open: boolean
  user: User | null
  readonly?: boolean
}>()

const rolesApi = useRoleApi()
const { data: roles } = rolesApi.getRoles()

const emit = defineEmits(['update:open', 'user-updated'])

const form = useForm({
  validationSchema: toTypedSchema(updateUserSchema as any),
})

watch(
  () => props.user,
  (user) => {
    if (user) {
      const cleaned = {
        ...user,
        email: user.email ?? undefined,
        name: user.name ?? undefined,
        roleId: user.roleId ?? undefined,
      }

      form.setValues(cleaned)
    }
  },
  { immediate: true },
)

const onSubmit = form.handleSubmit(async (values) => {
  if (!props.user) return

  try {
    await updateUser(props.user.id, values)
    toast.success('Usuário atualizado com sucesso!')

    emit('update:open', false)
    emit('user-updated')
  } catch (error) {
    toast.error(`Erro ao atualizar Usuário: ${extractErrorMessage(error)}`)
  }
})

const isReadonly = computed(() => props.readonly === true)

const dialogTitle = computed(() => (isReadonly.value ? 'Visualizar' : 'Editar'))

const dialogDescription = computed(() =>
  isReadonly.value ? 'Veja os dados do Usuário.' : 'Atualize os dados do Usuário.',
)
</script>

<template>
  <UiDialog :open="props.open" @update:open="emit('update:open', $event)">
    <UiDialogContent class="my-2">
      <UiDialogHeader class="flex flex-col items-start gap-1">
        <UiDialogTitle class="text-2xl font-bold">{{ dialogTitle }}</UiDialogTitle>
        <UiDialogDescription class="text-base">{{ dialogDescription }}</UiDialogDescription>
      </UiDialogHeader>
      <form id="update-user-form" class="space-y-2" @submit="onSubmit">
        <UiFormField v-slot="{ componentField }" name="name">
          <UiFormItem>
            <UiFormLabel>Nome</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" v-bind="componentField" :readonly="props.readonly" :disabled="props.readonly" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="email">
          <UiFormItem>
            <UiFormLabel>Email</UiFormLabel>
            <UiFormControl>
              <UiInput type="email" v-bind="componentField" :readonly="props.readonly" :disabled="props.readonly" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField, value }" name="roleId">
          <UiFormItem>
            <UiFormLabel>Nivel de Permissão</UiFormLabel>
            <UiFormControl>
              <UiSelect v-bind="componentField" :readonly="props.readonly" :disabled="props.readonly" :value="value">
                <UiSelectTrigger class="w-full">
                  <UiSelectValue placeholder="Selecione o nível de permissão" />
                </UiSelectTrigger>
                <UiSelectContent>
                  <UiSelectItem v-for="role in roles || []" :key="role.id" :value="role.id">
                    {{ role.name }}
                  </UiSelectItem>
                </UiSelectContent>
              </UiSelect>
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>
      </form>
      <UiDialogFooter v-if="!props.readonly" class="flex items-end">
        <UiButton form="update-user-form" type="submit">Salvar</UiButton>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
