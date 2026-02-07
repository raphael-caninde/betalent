import { ALLOWED_FILE_TYPES } from './varsUtils'

export function isAllowedImportFile(file) {
    if (!file?.name) return false
    const ext = '.' + file.name.split('.').pop().toLowerCase()
    return ALLOWED_FILE_TYPES.includes(ext)
}

/**
 * Verifica se um objeto File é um arquivo CSV.
 * @param {File | null} file O arquivo a ser verificado.
 * @returns {boolean}
 */
export function isCsv(file) {
    if (!file || !file.name) return false
    const ext = '.' + file.name.split('.').pop().toLowerCase()
    return ext === '.csv'
}
  
/**
 * Formata o tamanho de um arquivo de bytes para uma string legível.
 * @param {number} bytes O número de bytes.
 * @returns {string} O tamanho do arquivo formatado (ex: "1.23 MB").
 */
export function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
  
/**
 * Inicia o download de um arquivo CSV no navegador.
 * @param {string} filename O nome do arquivo a ser baixado.
 * @param {string} content O conteúdo do CSV.
 * @returns {boolean} Retorna true se o download foi iniciado, false em caso de erro.
 */
export function downloadCsv(filename, content) {
    try {
        const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
      
        a.href = url
        a.download = filename
      
        document.body.appendChild(a)
        a.click()
      
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        
        return true
    } catch (e) {
        console.error('Download CSV error:', e)
        return false
    }
}