<script setup lang="ts">
import { useForm } from 'vee-validate'
import { createEquipmentSchema } from '~/utils/schemas/equipment-schema'
import { toTypedSchema } from '@vee-validate/zod'
import { toast } from 'vue-sonner'
import { useToolApi } from '~/composables/api/use-tool-api'
import type { ErrorResponse } from '~/types/error-type'
import * as XLSX from 'xlsx'
import { CloudUpload } from 'lucide-vue-next'

const { createTool, createToolsLote } = useToolApi()

const props = defineProps<{
  open: boolean
}>()

const excelFile = ref<File | null>(null)
const parsedExcelData = ref<{ name: string; code: string }[]>([])

const emit = defineEmits(['update:open', 'tool-added'])

const form = useForm({
  validationSchema: toTypedSchema(createEquipmentSchema as any),
})

const onSubmit = form.handleSubmit(async (values) => {
  try {
    await createTool(values)

    toast.success('Ferramenta adicionada com sucesso!')
    form.resetForm()

    emit('update:open', false)
    emit('tool-added')
  } catch (error) {
    const err = error as ErrorResponse
    const msg = err.data.message ?? err.data.statusMessage ?? err.statusMessage ?? 'Erro desconhecido.'
    toast.error(`${msg}`)
  }
})

function handleCsvChange(e: Event) {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  excelFile.value = file

  const reader = new FileReader()
  reader.onload = (event) => {
    try {
      const data = new Uint8Array(event.target?.result as ArrayBuffer)
      const workbook = XLSX.read(data, { type: 'array' })
      const sheetName = workbook.SheetNames[0]
      const sheet = workbook.Sheets[sheetName]
      const json = XLSX.utils.sheet_to_json<Record<string, any>>(sheet)

      const normalize = (str: string) =>
        str
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .trim()

      const mapped = json
        .map((row) => {
          const normalizedRow: Record<string, any> = {}
          for (const key in row) {
            normalizedRow[normalize(key)] = row[key]
          }

          return {
            name: normalizedRow['nome'] ?? normalizedRow['name'] ?? '',
            code: normalizedRow['codigo'] ?? normalizedRow['code'] ?? '',
          }
        })
        .filter((r) => r.name)
        .map((r) => ({
          name: String(r.name).trim(),
          code: r.code ? String(r.code).trim() : '',
        }))

      parsedExcelData.value = mapped

      toast.success(`${mapped.length} ferramentas lidas do arquivo Excel.`)
    } catch (error) {
      toast.error(`Erro ao ler planilha: ${error}`)
    }
  }

  reader.readAsArrayBuffer(file)
}

async function handleCreateToolsLote() {
  if (!parsedExcelData.value.length) {
    toast.error('Nenhum dado Excel lido.')
    return
  }

  try {
    await createToolsLote(parsedExcelData.value)
    toast.success('Ferramentas adicionadas em lote com sucesso!')
    parsedExcelData.value = []
    excelFile.value = null
    emit('tool-added')
    emit('update:open', false)
  } catch (error) {
    const err = error as ErrorResponse
    const msg = err.data.message ?? err.data.statusMessage ?? err.statusMessage ?? 'Erro ao cadastrar em lote.'
    toast.error(msg)
  }
}

watch(
  () => props.open,
  (newVal) => {
    if (!newVal) {
      excelFile.value = null
      parsedExcelData.value = []
    }
  },
)
</script>

<template>
  <UiDialog :open="props.open" @update:open="emit('update:open', $event)">
    <UiDialogTrigger>
      <UiButton variant="default">Adicionar Novo </UiButton>
    </UiDialogTrigger>
    <UiDialogContent class="min-w-max" @open-auto-focus.prevent>
      <UiDialogHeader class="flex flex-col items-start gap-1 text-nowrap">
        <UiDialogTitle class="text-2xl font-bold">Cadastro de Ferramentas</UiDialogTitle>
        <UiDialogDescription class="text-base">Insira os dados para cadastro.</UiDialogDescription>
      </UiDialogHeader>
      <form id="create-tool-form" class="my-2 space-y-2" @submit="onSubmit">
        <UiFormField v-slot="{ componentField }" name="name">
          <UiFormItem>
            <UiFormLabel>Nome</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="code">
          <UiFormItem>
            <UiFormLabel>Código</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" placeholder="PROD-BETA-42" v-bind="componentField" />
            </UiFormControl>
            <UiFormDescription> Este é o código único para identificar a ferramenta. </UiFormDescription>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>
      </form>
      <UiDialogFooter class="flex items-end">
        <UiPopover>
          <UiPopoverTrigger as-child>
            <UiButton type="button" variant="default"> Cadastrar Ferramentas em Lote </UiButton>
          </UiPopoverTrigger>

          <UiPopoverContent class="w-96">
            <div class="flex flex-col gap-4">
              <div class="space-y-2">
                <h4 class="leading-none font-medium">Cadastro em Lote</h4>
                <p class="text-muted-foreground text-sm">
                  Certifique-se de que o arquivo possui as colunas "nome" e "codigo".
                </p>
              </div>

              <div class="grid grid-cols-3 items-center gap-4">
                <UiLabel>Arquivo</UiLabel>
                <UiInput type="file" accept=".xls,.xlsx" class="col-span-2 text-xs" @change="handleCsvChange" />
              </div>

              <UiButton class="mt-2 w-full" @click="handleCreateToolsLote">
                <CloudUpload />
                {{ excelFile ? `Enviar ${excelFile.name}` : 'Enviar' }}
              </UiButton>
            </div>
          </UiPopoverContent>
        </UiPopover>
        <UiButton form="create-tool-form" type="submit"> Salvar </UiButton>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
