/**
 * Utilitários para manipulação de arquivos
 */

/**
 * Verifica se um arquivo é uma imagem baseado no tipo MIME ou extensão
 */
export const isImageFile = (item) => {
    if (!item) return false
    
    // Verifica pelo tipo MIME
    if (item.fileType && item.fileType.startsWith('image/')) {
        return true
    }
    
    // Verifica pela extensão do arquivo
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp', '.ico', '.tiff']
    const fileName = item.name?.toLowerCase() || ''
    
    return imageExtensions.some(ext => fileName.endsWith(ext))
}

/**
 * Verifica se um arquivo é um documento de texto
 */
export const isTextDocument = (item) => {
    if (!item) return false
    
    const textTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'text/html',
        'application/rtf'
    ]
    
    return textTypes.includes(item.fileType)
}

/**
 * Verifica se um arquivo é um vídeo
 */
export const isVideoFile = (item) => {
    if (!item) return false
    
    return item.fileType?.startsWith('video/') || false
}

/**
 * Verifica se um arquivo é um áudio
 */
export const isAudioFile = (item) => {
    if (!item) return false
    
    return item.fileType?.startsWith('audio/') || false
}

/**
 * Obtém o tipo de preview apropriado para um item
 */
export const getPreviewType = (item) => {
    if (!item || item.type === 'folder') return 'folder'
    
    if (isImageFile(item) && item.previewUrl) return 'image'
    if (isTextDocument(item) && item.previewContent) return 'document'
    if (isVideoFile(item)) return 'video'
    if (isAudioFile(item)) return 'audio'
    
    return 'default'
}

/**
 * Filtra itens baseado em uma query de busca
 */
export const filterItems = (items, query) => {
    if (!query || !query.trim()) {
        return items
    }
    
    const searchTerm = query.toLowerCase().trim()
    
    return items.filter(item => {
        // Busca no nome do arquivo/pasta
        if (item.name && item.name.toLowerCase().includes(searchTerm)) {
            return true
        }
        
        // Busca no conteúdo de preview (para documentos)
        if (item.previewContent) {
            const title = item.previewContent.title?.toLowerCase() || ''
            const text = item.previewContent.text?.toLowerCase() || ''
            
            if (title.includes(searchTerm) || text.includes(searchTerm)) {
                return true
            }
        }
        
        // Busca no tipo de arquivo
        if (item.fileType && item.fileType.toLowerCase().includes(searchTerm)) {
            return true
        }
        
        return false
    })
}