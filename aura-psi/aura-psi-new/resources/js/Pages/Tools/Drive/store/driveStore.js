import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

/**
 * Store centralizado do Drive usando Setup Store do Pinia
 * Gerencia navegação por pastas, itens atuais e estado da aplicação
 */
export const useDriveStore = defineStore('drive', () => {

    // =====================================
    // ESTADO REATIVO (STATE)
    // =====================================

    const currentPath = ref([])
    const rootItems = ref([])
    const currentItems = ref([])
    const isLoading = ref(false)
    const error = ref(null)
    const viewMode = ref('grid') // Preferência de visualização do usuário

    // =====================================
    // GETTERS (COMPUTED)
    // =====================================

    const breadcrumbPath = computed(() => {
        const basePath = 'Documentos'
        if (currentPath.value.length === 0) {
            return basePath
        }
        return basePath + '\\' + currentPath.value.map(item => item.name).join('\\')
    })

    const isAtRoot = computed(() => currentPath.value.length === 0)

    const currentFolderContext = computed(() => {
        if (currentPath.value.length === 0) {
            return {
                name: 'Documentos',
                path: 'Documentos',
                isRoot: true
            }
        }
        
        const currentFolder = currentPath.value[currentPath.value.length - 1]
        return {
            name: currentFolder.name,
            path: breadcrumbPath.value,
            isRoot: false
        }
    })

    // =====================================
    // ACTIONS
    // =====================================

    /**
     * Inicializa o store com os itens da raiz
     */
    const initializeItems = (items) => {
        rootItems.value = items
        currentItems.value = items
        currentPath.value = []
    }

    /**
     * Navega para uma pasta específica
     */
    const navigateToFolder = (folder) => {
        if (folder.type === 'folder') {
            currentPath.value.push({ id: folder.id, name: folder.name })
            // Permite navegação para pastas vazias ou sem propriedade items
            currentItems.value = folder.items || []
        }
    }

    /**
     * Navega para um nível específico do breadcrumb
     */
    const navigateToLevel = (index) => {
        if (index === -1) {
            // Voltar para a raiz
            currentPath.value = []
            currentItems.value = rootItems.value
        } else {
            // Navegar para um nível específico
            const targetPath = currentPath.value.slice(0, index + 1)
            let items = rootItems.value

            // Navegar através do caminho
            for (const pathItem of targetPath) {
                const folder = items.find(item => item.id === pathItem.id && item.type === 'folder')
                if (folder) {
                    items = folder.items || []
                }
            }

            currentPath.value = targetPath
            currentItems.value = items
        }
    }

    /**
     * Volta para a pasta pai
     */
    const navigateBack = () => {
        if (currentPath.value.length > 0) {
            navigateToLevel(currentPath.value.length - 2)
        }
    }

    /**
     * Reseta a navegação para a raiz
     */
    const resetNavigation = () => {
        currentPath.value = []
        currentItems.value = rootItems.value
    }

    /**
     * Atualiza a preferência de visualização
     */
    const setViewMode = (mode) => {
        viewMode.value = mode
    }

    /**
     * Cria uma nova pasta na localização atual
     */
    function createFolder(folderName) {
        // Validação: verifica se já existe uma pasta com o mesmo nome
        const existingItem = currentItems.value.find(
            item => item.name.toLowerCase() === folderName.toLowerCase()
        )
        
        if (existingItem) {
            throw new Error(`Já existe um item com o nome "${folderName}" nesta pasta`)
        }

        const newFolder = {
            id: Date.now(), // ID temporário baseado em timestamp
            type: 'folder',
            name: folderName,
            lastModified: 'agora',
            itemCount: 0,
            items: []
        }

        // Se estamos na raiz, adiciona ao rootItems
        if (currentPath.value.length === 0) {
            rootItems.value.push(newFolder)
            currentItems.value = [...rootItems.value]
        } else {
            // Navega até a pasta atual e adiciona a nova pasta
            let targetItems = rootItems.value
            
            for (const pathItem of currentPath.value) {
                const folder = targetItems.find(item => item.id === pathItem.id && item.type === 'folder')
                if (folder) {
                    targetItems = folder.items
                }
            }
            
            targetItems.push(newFolder)
            currentItems.value = [...targetItems]
        }

        return newFolder
    }

    /**
     * Pega um folder específico através do ID ou do PATH
     * @param {string} folderId - ID da pasta
     */
    function getFolder(folderId) {
        let targetItems = rootItems.value
        return targetItems.find(item => item.id === folderId && item.type === 'folder')
    }

    /**
     * Mover algum arquivo ou pasta para dentro de uma pasta esepecífica
     * @param {string} item - Item a ser movido
     * @param {string} targetFolder - Objeto da pasta de destino
     */
    function moveToFolder(item, targetFolder) {
        const targetItems = currentPath.value.length === 0 ? rootItems.value : currentItems.value
        const itemIndex = targetItems.findIndex(i => i.id === item.id)

        if (itemIndex === -1) {
            throw new Error('Item não encontrado')
        }

        // Verifica se o item já existe na pasta de destino
        const existingItem = targetFolder.items.find(i => i.id === item.id)
        if (existingItem) {
            throw new Error(`O item "${item.name}" já existe nesta pasta`)
        }

        const itemToMove = targetItems.splice(itemIndex, 1)[0]
        targetFolder.items.push(itemToMove)

        // Reload current items
        currentItems.value = [...targetItems]

        return targetItems
    }

    /**
     * Renomeia uma pasta específica
     */
    function renameFolder(folderId, newName) {
        const targetItems = currentPath.value.length === 0 ? rootItems.value : currentItems.value
        const folderIndex = targetItems.findIndex(item => item.id === folderId)

        if (folderIndex === -1) {
            throw new Error('Pasta não encontrada')
        }

        // Verifica se o novo nome já existe
        const existingItem = targetItems.find(item => item.name.toLowerCase() === newName.toLowerCase())
        if (existingItem) {
            throw new Error(`Já existe um item com o nome "${newName}" nesta pasta`)
        }

        targetItems[folderIndex].name = newName
        return targetItems[folderIndex]
    }

    /**
     * Deleta uma pasta específica
     */
    function deleteFolder(folderId) {
        const targetItems = currentPath.value.length === 0 ? rootItems.value : currentItems.value
        const folderIndex = targetItems.findIndex(item => item.id === folderId)

        if (folderIndex === -1) {
            throw new Error('Pasta não encontrada')
        }

        targetItems.splice(folderIndex, 1)
        return targetItems
    }

    /**
     * Cria um novo arquivo na localização atual
     */
    function createFile(fileData) {
        const fileName = `${fileData.name}.${fileData.extension}`
        
        // Validação: verifica se já existe um arquivo com o mesmo nome
        const existingItem = currentItems.value.find(
            item => item.name.toLowerCase() === fileName.toLowerCase()
        )
        
        if (existingItem) {
            throw new Error(`Já existe um item com o nome "${fileName}" nesta pasta`)
        }

        // Mapear tipo de arquivo para MIME type
        const mimeTypes = {
            'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'pdf': 'application/pdf',
            'txt': 'text/plain'
        }

        const newFile = {
            id: Date.now() + Math.random(), // ID único
            type: 'file',
            name: fileName,
            size: '0 KB', // Arquivo novo começa vazio
            lastModified: 'agora',
            fileType: mimeTypes[fileData.extension] || 'application/octet-stream',
            previewContent: {
                title: 'Documento em branco',
                text: `Novo documento: ${fileName}`
            }
        }

        // Se estamos na raiz, adiciona ao rootItems
        if (currentPath.value.length === 0) {
            rootItems.value.push(newFile)
            currentItems.value = [...rootItems.value]
        } else {
            // Navega até a pasta atual e adiciona o novo arquivo
            let targetItems = rootItems.value
            
            for (const pathItem of currentPath.value) {
                const folder = targetItems.find(item => item.id === pathItem.id && item.type === 'folder')
                if (folder) {
                    targetItems = folder.items
                }
            }
            
            targetItems.push(newFile)
            currentItems.value = [...targetItems]
        }

        return newFile
    }

    /**
     * Pega um arquivo específico através do ID ou do PATH
     * @param {string} fileId - ID do arquivo
     */
    function getFile(fileId) {
        let targetItems = rootItems.value
        return targetItems.find(item => item.id === fileId && item.type === 'file')
    }

    /**
     * Pega a pasta pai de um arquivo específico
     * @param {string} fileId - ID do arquivo
     */
    function getParentFolder(fileId) {
        let targetItems = rootItems.value

        for (const item of targetItems) {
            if (item.type === 'folder') {
                const file = item.items.find(file => file.id === fileId)
                if (file) {
                    return item
                }
            }
        }

        return null
    }

    /**
     * Renomeia um arquivo específico
     */
    function renameFile(file, newName) {
        // Verifica se o novo nome termina com a extensão correta
        const fileExtension = file.name.split('.').pop()
        if (!newName.endsWith(fileExtension)) {
            newName = `${newName}.docx`
            return newName
        }

        file.name = newName
        return file
    }

    /**
     * Atualiza o conteudo de um arquivo específico
     * @param {object} file
     * @param {string} newContent
     */
    function updateFile(file, newContent) {
        console.log(file)
    }

    /**
     * Deleta um arquivo específico
     */
    function deleteFile(fileId) {
        const targetItems = currentPath.value.length === 0 ? rootItems.value : currentItems.value
        const fileIndex = targetItems.findIndex(item => item.id === fileId)

        if (fileIndex === -1) {
            throw new Error('Arquivo não encontrado')
        }

        // Arquivo pertence a alguma pasta? Se sim, recalcular a quantidade de itens dentro dela
        const parentFolder = getParentFolder(fileId)
        
        if(parentFolder !== null){
            parentFolder.itemCount = Math.max(0, parentFolder.itemCount - 1)
        }

        targetItems.splice(fileIndex, 1)
        return targetItems
    }

    // =====================================
    // RETORNO DO STORE
    // =====================================

    return {
        // State
        currentPath,
        rootItems,
        currentItems,
        isLoading,
        error,
        viewMode,

        // Getters
        breadcrumbPath,
        isAtRoot,
        currentFolderContext,

        // General Actions
        initializeItems,
        navigateToFolder,
        navigateToLevel,
        navigateBack,
        resetNavigation,
        setViewMode,
        moveToFolder,

        // Folder Actions
        createFolder,
        getFolder,
        renameFolder,
        deleteFolder,

        // File Actions
        createFile,
        getFile,
        renameFile,
        updateFile,
        deleteFile,
    }
})