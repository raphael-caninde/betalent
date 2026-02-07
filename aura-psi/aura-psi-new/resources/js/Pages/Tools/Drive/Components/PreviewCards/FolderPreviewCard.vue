<script setup>
import { computed } from 'vue'
import {
    FolderIcon,
    DocumentIcon,
    PhotographIcon,
    FilmIcon,
    TableIcon,
    DocumentTextIcon
} from '@heroicons/vue/solid'
import TextDocumentPreviewCard from './TextDocumentPreviewCard.vue'
import { useDragAndDrop } from '../../composables/useDragAndDrop'

// Props do componente
const props = defineProps({
    item: { type: Object, required: true }
})

// Composable de drag and drop
const { dragOverFolder } = useDragAndDrop()

// Função para identificar o tipo de arquivo pela extensão
function getFileType(fileName = '') {
    if (!fileName) return ''

    const extension = fileName.split('.').pop().toLowerCase()

    // Imagens
    if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'heic', 'avif', 'svg'].includes(extension)) {
        return `image/${extension}`
    }

    // Videos
    if (['mp4', 'mov', 'webm', 'mkv', 'avi'].includes(extension)) {
        return `video/${extension}`
    }

    // Planilhas
    if (['xlsx', 'xls', 'ods', 'csv'].includes(extension)) {
        return 'application/spreadsheet'
    }

    // PDF
    if (extension === 'pdf') {
        return 'application/pdf'
    }

    // Documentos de texto
    if (['doc', 'docx', 'rtf', 'odt', 'txt', 'md'].includes(extension)) {
        return 'application/msword'
    }

    return ''
}

// Função para obter o tipo MIME do item
function getItemType(item) {
    return item.fileType || getFileType(item.name) || ''
}

// Função para escolher o ícone baseado no tipo de arquivo
function getIconForFileType(fileType) {
    if (fileType.startsWith('image/')) return PhotographIcon
    if (fileType.startsWith('video/')) return FilmIcon
    if (fileType.includes('spreadsheet') || fileType.includes('xlsx') || fileType.includes('sheet')) return TableIcon
    if (fileType.includes('pdf')) return DocumentTextIcon
    if (fileType.includes('msword') || fileType.includes('doc') || fileType.includes('rtf')) return DocumentIcon

    return DocumentIcon
}

// Função para escolher a cor baseada no tipo de arquivo
function getColorForFileType(fileType) {
    if (!fileType) return 'text-slate-500'
    if (fileType.startsWith('image/')) return 'text-purple-500'
    if (fileType.startsWith('video/')) return 'text-rose-500'
    if (fileType.includes('spreadsheet') || fileType.includes('xlsx') || fileType.includes('sheet')) return 'text-green-500'
    if (fileType.includes('pdf')) return 'text-red-500'
    if (fileType.includes('msword') || fileType.includes('doc') || fileType.includes('rtf')) return 'text-blue-500'

    return 'text-slate-500'
}

// Lista dos arquivos para mostrar no preview (máximo 3)
const previewFiles = computed(() => {
    const currentItem = props.item

    // Se for um arquivo único, retorna só ele
    if (currentItem.type === 'file') {
        const fileType = getItemType(currentItem)
        return [{
            icon: getIconForFileType(fileType),
            thumbnail: currentItem.previewUrl || null,
            type: fileType,
            previewContent: currentItem.previewContent || null,
            name: currentItem.name || ''
        }]
    }

    // Se for uma pasta, pega até 3 arquivos filhos
    const childFiles = Array.isArray(currentItem.items) ? currentItem.items : []
    return childFiles.slice(0, 3).map(child => {
        const fileType = getItemType(child)
        return {
            icon: getIconForFileType(fileType),
            thumbnail: child.previewUrl || null,
            type: fileType,
            previewContent: child.previewContent || null,
            name: child.name || ''
        }
    })
})

// Ícone principal para mostrar quando não há preview
const mainIcon = computed(() => {
    const currentItem = props.item

    if (currentItem.type === 'file') {
        return getIconForFileType(getItemType(currentItem))
    }

    if (previewFiles.value.length > 0) {
        return getIconForFileType(previewFiles.value[0].type)
    }

    return DocumentIcon
})

// Cor principal para o ícone
const mainColor = computed(() => {
    // const currentItem = props.item

    // if (currentItem.type === 'file') {
    //     return getColorForFileType(getItemType(currentItem))
    // }

    // if (previewFiles.value.length > 0) {
    //     return getColorForFileType(previewFiles.value[0].type)
    // }

    return 'text-slate-500'
})

// Número de itens na pasta (badge)
const itemCount = computed(() => {
    const currentItem = props.item

    if (currentItem.type !== 'folder') return null

    // Prioriza itemCount se existir, senão conta os items do array
    if (typeof currentItem.itemCount === 'number') {
        return currentItem.itemCount
    }

    if (Array.isArray(currentItem.items)) {
        return currentItem.items.length
    }

    return null
})

// Texto de preview para documentos
const documentPreview = computed(() => {
    const currentItem = props.item

    if (currentItem.type !== 'file' || !currentItem.previewContent) {
        return ''
    }

    const title = currentItem.previewContent.title ? `${currentItem.previewContent.title}: ` : ''
    const text = (currentItem.previewContent.text || '').replace(/\n/g, ' · ')
    const fullText = (title + text).trim()

    // Limita o texto a 80 caracteres
    if (fullText.length > 80) {
        return fullText.slice(0, 77) + '...'
    }

    return fullText
})

// Obtém apenas o primeiro arquivo para preview
const firstFile = computed(() => {
    return previewFiles.value.length > 0 ? previewFiles.value[0] : null
})
</script>

<template>
    <div class="group relative inline-block select-none">
        <!-- Efeito de brilho ao passar o mouse -->
        <div class="absolute inset-0 rounded-xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            :class="[
                mainColor.replace('text-', 'bg-').replace('500', '400') || 'bg-slate-400',
                'bg-opacity-20'
            ]">
        </div>

        <!-- Container principal da pasta -->
        <div
            class="relative w-[200px] h-[150px] will-change-transform transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-active:scale-[0.99]">

            <!-- Sombra da pasta (usando ícone do Heroicons como base) -->
            <FolderIcon class="absolute inset-0 size-full text-slate-300/0 drop-shadow-sm translate-y-[2px]"
                aria-hidden="true" />

            <!-- Parte de trás da pasta -->
            <div class="absolute inset-0 rounded-[14px] bg-gradient-to-br transition-colors duration-200"
                :class="[
                    dragOverFolder && dragOverFolder.id === item.id 
                        ? 'from-indigo-300 to-indigo-400 dark:from-indigo-400 dark:to-indigo-500 border-indigo-200/70 dark:border-indigo-900/40'
                        : 'from-amber-300 to-amber-400 dark:from-amber-400 dark:to-amber-500 border-amber-200/70 dark:border-amber-900/40',
                    'border shadow-lg'
                ]">
            </div>

            <!-- Área onde fica o primeiro arquivo (dentro da pasta) -->
            <div class="absolute inset-x-4 top-3 z-10 flex items-center justify-center pointer-events-none">

                <!-- Se há arquivo para mostrar -->
                <template v-if="firstFile">
                    <!-- Preview especial para documentos com texto -->
                    <TextDocumentPreviewCard v-if="firstFile.previewContent && (
                        firstFile.type.includes('msword') || firstFile.type.includes('pdf') || firstFile.name.endsWith('.txt') || firstFile.name.endsWith('.docx')
                    )" :item="firstFile" />

                    <!-- Preview padrão para outros tipos de arquivo -->
                    <div v-else
                        class="w-[84px] h-[56px] rounded-lg bg-white/92 dark:bg-slate-800/92 border border-black/5 dark:border-white/10 shadow-md overflow-hidden flex items-center justify-center">

                        <!-- Se tem thumbnail (imagem), mostra a imagem -->
                        <img v-if="firstFile.thumbnail" :src="firstFile.thumbnail" class="w-full h-full object-cover"
                            :alt="firstFile.type || 'preview'" />

                        <!-- Se não tem thumbnail, mostra o ícone -->
                        <component v-else :is="firstFile.icon" class="w-8 h-8"
                            :class="getColorForFileType(firstFile.type)" />
                    </div>
                </template>
            </div>

            <!-- Parte da frente da pasta (cria o efeito de "bolso") -->
            <div class="absolute inset-x-0 bottom-0 h-[65%] z-20 rounded-b-[14px] 
            rounded-lg bg-gradient-to-b transition-colors duration-200 border-t border-white/70 dark:border-white/20 shadow-lg"
                :class="[
                    dragOverFolder && dragOverFolder.id === item.id 
                        ? 'from-indigo-200 to-indigo-300 dark:from-indigo-300 dark:to-indigo-400'
                        : 'from-amber-200 to-amber-300 dark:from-amber-300 dark:to-amber-400'
                ]">
            </div>

            <!-- Efeito de brilho que se move ao passar o mouse -->
            <div
                class="absolute -inset-[2px] rounded-[16px] overflow-hidden pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div class="absolute inset-0 -translate-x-full group-hover:translate-x-full duration-1000 ease-out">
                </div>
            </div>

            <!-- Badge com número de itens (só para pastas) -->
            <div v-if="itemCount !== null && itemCount > 0"
                class="absolute bg-aura_blue-main -top-2 -right-2 z-30 text-[10px] leading-none px-1.5 py-1 rounded-full font-medium text-white shadow-md"
                :class="mainColor.replace('text-', 'bg-')" :aria-label="`${itemCount} itens na pasta`"
                :title="`${itemCount} itens`">
                {{ itemCount }}
            </div>
        </div>
    </div>
</template>