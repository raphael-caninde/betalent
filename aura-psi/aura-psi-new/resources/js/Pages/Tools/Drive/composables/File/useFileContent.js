import { ref, computed } from 'vue';

export function useFileContent(file) {
    // Estado reativo para edição do título
    const fileTitle = ref(file?.name || 'Documento sem título');

    // Conteúdo do documento
    const documentContent = ref(
        file?.content || file?.note_content || `<p>Tive um probleminha ao carregar as informações deste documento...</p>`
    );

    // Detecta o tipo de arquivo baseado na extensão ou MIME type
    const fileExtension = computed(() => {
        if (file?.name && file.name.includes('.')) {
            return file.name.split('.').pop().toLowerCase();
        }

        // Fallback usando MIME type
        if (file?.fileType) {
            const mimeToExt = {
                'application/pdf': 'pdf',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
                'application/msword': 'doc',
                'text/plain': 'txt',
                'text/html': 'html',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
                'application/vnd.ms-excel': 'xls',
                'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
                'application/vnd.ms-powerpoint': 'ppt',
                'image/jpeg': 'jpg',
                'image/png': 'png',
                'image/gif': 'gif',
                'image/svg+xml': 'svg'
            };
            return mimeToExt[file.fileType] || 'unknown';
        }

        return 'unknown';
    });

    // Computed properties para tipos de arquivo
    const isDocxFile = computed(() => fileExtension.value === 'docx');
    const isPdfFile = computed(() => fileExtension.value === 'pdf');
    const isImageFile = computed(() => ['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(fileExtension.value));
    const isEditableFile = computed(() => ['docx', 'txt', 'html'].includes(fileExtension.value));
    const isOfficeFile = computed(() => ['docx', 'doc', 'xlsx', 'xls', 'pptx', 'ppt'].includes(fileExtension.value));

    // URL do arquivo para visualização
    const fileUrl = computed(() => {
        // Por enquanto, retorna uma URL de exemplo
        // No futuro, isso virá do backend: `/api/files/${file.id}/view`
        return file?.url || '#';
    });

    // URL específica para PDF
    const pdfUrl = computed(() => {
        return isPdfFile.value ? fileUrl.value : null;
    });

    // Função para atualizar o título
    const updateTitle = (newTitle) => {
        fileTitle.value = newTitle;
    };

    // Função para atualizar o conteúdo
    const updateContent = (newContent) => {
        documentContent.value = newContent;
    };

    return {
        // Estado
        fileTitle,
        documentContent,
        
        // Computed properties
        fileExtension,
        isDocxFile,
        isPdfFile,
        isImageFile,
        isEditableFile,
        isOfficeFile,
        fileUrl,
        pdfUrl,
        
        // Métodos
        updateTitle,
        updateContent
    };
}