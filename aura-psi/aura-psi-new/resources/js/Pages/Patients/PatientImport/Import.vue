<script setup>
    import { ref, computed, watchEffect } from 'vue'
    import { useForm, usePage } from '@inertiajs/vue3'
    import { toast } from 'vue3-toastify'

    // Componentes e Layouts
    import AuthenticatedLayout from '@/Layouts/Authenticated.vue'
    import Button from '@/Components/Button.vue'
    import InputError from '@/Components/FormComponentes/InputError.vue'
    import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue'
    import { CheckIcon, XIcon, InformationCircleIcon, DownloadIcon } from '@heroicons/vue/solid'
    import StepBar from '@/Components/FormComponentes/StepBar.vue'
    import { UploadIcon } from '@heroicons/vue/outline'
    import { ChevronLeftIcon, ChevronRightIcon } from '@/Components/Icons/outline'

    // Store Pinia
    import { usePatientImportGenerationStore } from './Stores/PatientImportGenerationStore'
    import { useImportStepsStore } from './Stores/ImportStepsStore'

    // Constantes e Utils
    import { ALLOWED_FILE_TYPES, MAX_FILE_SIZE, MAX_IMPORT_ROWS, MODEL_HEADERS, MODEL_EXAMPLE } from './Utils/varsUtils'
    import { isCsv, formatFileSize } from './Utils/fileUtils'
    import { downloadXlsxTemplate } from './Utils/xlsxUtils'
    import { parseAndValidateSpreadsheet } from './Utils/spreadsheetParser'

    // --- SETUP ---
    const generationStore = usePatientImportGenerationStore()
    const stepsStore = useImportStepsStore()
    const page = usePage()
    const form = useForm({ file: null })

    // --- ESTADO DA UI (local ao componente) ---
    const selectedFile = ref(null)
    const isDragOver = ref(false)
    const fileInputRef = ref(null)
    const previewRows = ref([])
    const detectedColumns = ref([])
    const estimatedTotalLines = ref(0)
    const checks = ref({ extension: false, size: false, columns: false, rows: false })
    const helperErrors = ref([])

    // --- PROPRIEDADES COMPUTADAS ---
    const flashMessages = computed(() => page.props.flash)
    const currentStep = computed(() => stepsStore.currentStep)

    const importStatus = computed(() => ({
        isGenerating: generationStore.getIsGenerating,
        imported: generationStore.getLineImported,
        total: generationStore.getTotalLines,
        success: generationStore.getSuccess
    }))

    const importProgress = computed(() => generationStore.getImportProgress)

    const canSubmit = computed(() => {
        const allChecksOk =
            checks.value.extension &&
            checks.value.size &&
            checks.value.rows &&
            (isCsv(selectedFile.value) ? checks.value.columns : true)

        return (
            currentStep.value === 3 &&
            stepsStore.isStep1Done &&
            stepsStore.isStep2Done &&
            selectedFile.value &&
            allChecksOk &&
            !importStatus.value.isGenerating
        )
    })

    const checklist = computed(() => {
        const items = [
            { label: `Formato aceito (${ALLOWED_FILE_TYPES.join(', ')})`, ok: checks.value.extension },
            { label: `Até ${formatFileSize(MAX_FILE_SIZE)}`, ok: checks.value.size },
            { label: `Até ${MAX_IMPORT_ROWS} linhas de dados`, ok: checks.value.rows },
        ]
        if (isCsv(selectedFile.value)) {
            items.push({ label: 'Colunas do modelo corretas', ok: checks.value.columns })
        }
        return items
    })

    // --- MÉTODOS ---
    function resetFileSelection() {
        selectedFile.value = null
        form.file = null
        previewRows.value = []
        detectedColumns.value = []
        estimatedTotalLines.value = 0
        checks.value = { extension: false, size: false, columns: false, rows: false }
        helperErrors.value = []
        if (fileInputRef.value) fileInputRef.value.value = ''
    }

    async function processFile(file) {
        if (!file) return
        if (currentStep.value !== 3) {
            toast.error('Avance para o Passo 3 para enviar o arquivo.')
            return
        }
        resetFileSelection()
        try {
            const ext = '.' + file.name.split('.').pop().toLowerCase()
            checks.value.extension = ALLOWED_FILE_TYPES.includes(ext)
            checks.value.size = file.size <= MAX_FILE_SIZE

            if (!checks.value.extension) helperErrors.value.push('Tipo de arquivo não suportado.')
            if (!checks.value.size) helperErrors.value.push(`Arquivo excede o limite de ${formatFileSize(MAX_FILE_SIZE)}.`)

            if (helperErrors.value.length > 0) throw new Error('Validação básica falhou.')

            selectedFile.value = file
            form.file = file

            const result = await parseAndValidateSpreadsheet(file, MODEL_HEADERS, MAX_IMPORT_ROWS)
            previewRows.value = result.preview || []
            detectedColumns.value = result.columns || []
            estimatedTotalLines.value = result.estimatedTotalLines || 0
            checks.value.columns = !!result.validations?.columns
            checks.value.rows = !!result.validations?.rows
            helperErrors.value.push(...(result.errors || []))

            // Mantém a UI: preview só aparece quando CSV (template também assim)
            toast.success('Arquivo pronto para importação!')
        } catch (e) {
            toast.error('Não foi possível processar este arquivo.')
            resetFileSelection()
        }
    }

    const handleDrag = {
        over: (e) => { e.preventDefault(); if (!importStatus.value.isGenerating && currentStep.value === 3) isDragOver.value = true },
        leave: (e) => { e.preventDefault(); isDragOver.value = false },
        drop: (e) => {
            e.preventDefault()
            isDragOver.value = false
            if (importStatus.value.isGenerating || currentStep.value !== 3) return
            const f = e.dataTransfer?.files?.[0]
            processFile(f)
        }
    }

    function handleSubmit() {
        if (!canSubmit.value) {
            toast.error('Verifique os dados e o checklist antes de importar.')
            return
        }
        generationStore.setIsGenerating(true)
        form.post(route('patients.import.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                resetFileSelection()
                form.reset()
                stepsStore.resetSteps()
                toast.success('Importação iniciada! Acompanhe o progresso.')
            },
            onError: (errors) => {
                toast.error(errors.file || 'Erro ao iniciar importação.')
                generationStore.setIsGenerating(false)
            }
        })
    }

    function downloadTemplate() {
        downloadXlsxTemplate('modelo_importacao_pacientes.xlsx', MODEL_HEADERS, MODEL_EXAMPLE)
        toast.success('Modelo XLSX baixado! Agora leia as instruções.')
        stepsStore.completeStep1()
    }

    function acknowledgeInstructions() {
        toast.success('Perfeito! Vamos para o envio.')
        stepsStore.completeStep2()
    }

    // --- WATCHERS ---
    watchEffect(() => {
        if (generationStore.success && !generationStore.isGenerating) {
            toast.success('Importação concluída com sucesso!')
            generationStore.resetProgress()
        }
    })
</script>

<template>
    <AuthenticatedLayout title="Pacientes">
        <template #header>
            <div class="max-w-xl mx-auto space-y-8">
                <RedirectBackButton :route="route('patients.index')" />

                <h2 class="w-full text-center text-xl font-semibold leading-tight dark:text-white">
                    Importar Pacientes
                </h2>

                <StepBar
                    v-model="currentStep"
                    :labels="['Baixe o modelo', 'Instruções', 'Importar']"
                    color="aura"
                    :clickable="false"
                />
            </div>
        </template>

        <div class="max-w-xl mx-auto space-y-4">
            <!-- Flash messages -->
            <div v-if="flashMessages.success" class="bg-green-50 border border-green-200 rounded-2xl p-5">
                <div class="flex gap-3 items-start">
                    <CheckIcon class="w-6 h-6 text-green-600 flex-shrink-0" />
                    <div class="flex-1">
                        <p class="font-medium text-green-900">Sucesso</p>
                        <p class="text-green-800 text-sm">{{ flashMessages.success }}</p>
                        <Button :href="route('patients.index')" class="mt-3 bg-green-600 hover:bg-green-700">Ver pacientes</Button>
                    </div>
                </div>
            </div>

            <div v-if="flashMessages.error" class="bg-red-50 border border-red-200 rounded-2xl p-5">
                <div class="flex gap-3 items-start">
                    <XIcon class="w-6 h-6 text-red-600 flex-shrink-0" />
                    <div>
                        <p class="font-medium text-red-900">Erro na importação</p>
                        <p class="text-red-800 text-sm">{{ flashMessages.error }}</p>
                    </div>
                </div>
            </div>

            <!-- Progresso -->
            <div v-if="importStatus.isGenerating" class="bg-white border border-gray-200 rounded-2xl p-6">
                <div class="text-center space-y-4">
                    <div class="flex items-center justify-center gap-4">
                        <div class="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                        <div class="text-left">
                            <p class="font-semibold text-gray-900">Importação em andamento</p>
                            <p class="text-gray-600 text-sm">{{ importStatus.imported() }} de {{ importStatus.total() }} pacientes processados</p>
                        </div>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-blue-600 h-2 rounded-full transition-all" :style="{ width: importProgress + '%' }"></div>
                    </div>
                    <p class="text-xs text-gray-500">Você pode navegar pela plataforma — a importação continua.</p>
                </div>
            </div>

            <!-- PASSO 1: Baixar modelo -->
            <div v-if="currentStep === 1" class="bg-white rounded-2xl shadow-md p-5 space-y-4">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <DownloadIcon class="w-5 h-5 text-blue-700" />
                    </div>
                    <h3 class="text-base font-semibold text-gray-900">Baixe o modelo oficial (XLSX)</h3>
                </div>

                <p class="text-sm text-gray-700">
                    Baixe a planilha modelo da Aura em <b>.xlsx</b>. Você poderá enviar <b>.csv</b>, <b>.xlsx</b> ou <b>.xls</b> no passo 3.
                </p>

                <div v-if="!stepsStore.isStep1Done" class="space-y-4">
                    <div class="grid grid-cols-1 gap-3">
                        <Button @click="downloadTemplate" class="w-full flex items-center justify-center gap-2">
                            <DownloadIcon class="w-4 h-4" /> Baixar modelo XLSX
                        </Button>
                    </div>
                </div>

                <div v-else>
                    <div class="grid grid-cols-1 gap-3">
                        <Button @click="stepsStore.goToStep(2)" class="w-full flex items-center justify-center gap-2">
                            Ver instruções
                            <ChevronRightIcon class="size-5" />
                        </Button>
                    </div>
                </div>
            </div>

            <!-- PASSO 2: Instruções -->
            <div v-if="currentStep === 2" class="bg-white rounded-2xl shadow p-5 space-y-4">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                        <InformationCircleIcon class="w-5 h-5 text-amber-700" />
                    </div>
                    <h3 class="text-base font-semibold text-gray-900">Como preparar sua planilha</h3>
                </div>

                <ul class="text-sm text-gray-700 space-y-2">
                    <li>• Não altere os títulos das colunas do modelo.</li>
                    <li>• Colunas extras não serão consideradas no processamento.</li>
                    <li>• A Aura normaliza os telefones; garanta DDD e número corretos.</li>
                    <li>• Recorrências permitidas: <b>Semanal</b>, <b>Quinzenal</b>, <b>Mensal</b> ou <b>Livre</b>.</li>
                    <li>• Limites: até <b>{{ MAX_IMPORT_ROWS }}</b> pacientes e arquivo até <b>{{ formatFileSize(MAX_FILE_SIZE) }}</b>.</li>
                </ul>

                <div class="bg-gray-50 rounded-xl p-3 text-xs text-gray-600">
                    <p class="font-medium text-gray-700 mb-1">Colunas do modelo:</p>
                    <code class="break-words">
                        {{ MODEL_HEADERS.join(', ') }}
                    </code>
                </div>

                <div class="flex items-center justify-between">
                    <Button variant="secondary" @click="stepsStore.goToStep(1)" class="shadow-none gap-2">
                        <ChevronLeftIcon class="size-5" />
                        Voltar
                    </Button>
                    <Button @click="acknowledgeInstructions" class="px-6 gap-2">
                        Entendi
                        <CheckIcon class="size-5" />
                    </Button>
                </div>
            </div>

            <!-- PASSO 3: Envio -->
            <div v-if="currentStep === 3" class="bg-white border border-gray-200 rounded-2xl p-6">
                <form @submit.prevent="handleSubmit" class="space-y-6">
                    <div class="flex items-center justify-between">
                        <h3 class="text-base font-semibold text-gray-900">Hora de importar!</h3>
                    </div>

                    <div>
                        <label class="block text-base text-gray-900 mb-3">Selecione seu arquivo</label>
                        <div
                            @dragover="handleDrag.over"
                            @dragleave="handleDrag.leave"
                            @drop="handleDrag.drop"
                            class="relative border-2 border-dashed rounded-xl p-6 text-center transition"
                            :class="[
                                importStatus.isGenerating ? 'border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed' :
                                isDragOver ? 'border-blue-400 bg-blue-50' :
                                selectedFile ? 'border-green-400 bg-green-50' :
                                'border-gray-300 hover:border-blue-300 hover:bg-gray-50 cursor-pointer'
                            ]"
                        >
                            <input
                                ref="fileInputRef"
                                type="file"
                                :accept="ALLOWED_FILE_TYPES.join(',')"
                                @change="e=>processFile(e.target.files?.[0])"
                                :disabled="importStatus.isGenerating"
                                class="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                            />
                            <div v-if="!selectedFile" class="space-y-1">
                                <p class="text-sm text-gray-900 font-medium">Clique para selecionar ou arraste aqui</p>
                                <p class="text-xs text-gray-500">CSV/XLSX/XLS até {{ formatFileSize(MAX_FILE_SIZE) }}</p>
                            </div>
                            <div v-else class="space-y-1">
                                <p class="text-sm font-medium text-gray-900">{{ selectedFile.name }}</p>
                                <p class="text-xs text-gray-500">{{ formatFileSize(selectedFile.size) }}</p>
                                <button type="button" @click.stop="resetFileSelection" class="text-xs text-red-600 mt-2">Remover arquivo</button>
                            </div>
                        </div>
                        <InputError :message="form.errors.file" class="mt-2" />
                    </div>

                    <div v-if="selectedFile" class="bg-gray-50 rounded-xl p-4">
                        <p class="text-sm font-semibold text-gray-800 mb-3">Checklist rápido</p>
                        <div class="grid grid-cols-1 gap-2">
                            <div v-for="item in checklist" :key="item.label" class="flex items-center gap-2">
                                <CheckIcon v-if="item.ok" class="w-5 h-5 text-green-600 flex-shrink-0" />
                                <XIcon v-else class="w-5 h-5 text-gray-400 flex-shrink-0" />
                                <span class="text-sm" :class="item.ok ? 'text-gray-800' : 'text-gray-500'">{{ item.label }}</span>
                            </div>
                        </div>
                        <ul v-if="helperErrors.length" class="mt-3 text-xs text-red-600 list-disc list-inside space-y-1">
                            <li v-for="(e, i) in helperErrors" :key="i">{{ e }}</li>
                        </ul>
                    </div>

                    <!-- Prévia segue apenas para CSV, mantendo a estrutura original -->
                    <div v-if="isCsv(selectedFile) && previewRows.length" class="rounded-xl border border-gray-200 overflow-hidden">
                        <div class="bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 flex items-center justify-between">
                            <span>Pré-visualização (primeiras 5 linhas)</span>
                            <span class="text-xs text-gray-500">Estimado: {{ estimatedTotalLines }} pacientes</span>
                        </div>
                        <div class="overflow-x-auto">
                            <table class="min-w-full divide-y divide-gray-200 text-xs">
                                <thead class="bg-white">
                                    <tr>
                                        <th
                                            v-for="(h, i) in detectedColumns"
                                            :key="i"
                                            class="px-3 py-2 text-left font-semibold text-gray-900 whitespace-nowrap"
                                        >
                                            {{ h }}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody class="bg-white divide-y divide-gray-100">
                                    <tr v-if="previewRows.length === 0">
                                        <td :colspan="detectedColumns.length" class="px-3 py-4 text-center text-gray-500">Nenhuma linha de dados para pré-visualizar.</td>
                                    </tr>
                                    <tr v-else v-for="(row, ri) in previewRows" :key="ri">
                                        <td
                                            v-for="(cell, ci) in row"
                                            :key="ci"
                                            class="px-3 py-2 text-gray-700 whitespace-nowrap"
                                        >
                                            {{ cell }}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div class="flex items-center justify-between">
                        <Button variant="secondary" @click="stepsStore.goToStep(2)" class="shadow-none gap-2">
                            <ChevronLeftIcon class="size-5" />
                            Voltar
                        </Button>
                        <Button type="submit" :disabled="!canSubmit">
                            <span v-if="importStatus.isGenerating" class="flex items-center gap-2">
                                <svg class="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
                                </svg>
                                Importando...
                            </span>
                            <span v-else class="flex items-center gap-2">
                                <UploadIcon class="size-5" />
                                Importar
                            </span>
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
