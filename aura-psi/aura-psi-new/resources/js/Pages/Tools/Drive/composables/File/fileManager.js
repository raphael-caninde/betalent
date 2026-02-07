import { ref } from "vue";
import { router } from "@inertiajs/vue3";
import { useNotifications } from "@/utils/notifications";
import { useModalManager } from "../useModalManager";
import axios from "axios";

export function useFileManager() {
    const isLoading = ref(false);
    const error = ref(null);
    const { showError, showSuccess } = useNotifications();
    const { selectedItem, closeModal } = useModalManager();

    const createFileManager = async (data) => {
        isLoading.value = true;
        error.value = null;

        const fileData = {
            filename: data.file_name,
            folder_id: data.folder_id ?? null,
            content: data.content,
        };

        try {
            await axios.post(`/drive/unlocked/file/store`, fileData);

            isLoading.value = false;
            closeModal("createFile");
            closeModal("add");
            showSuccess("Arquivo Criado", `Arquivo criado com sucesso!`);
            router.reload();
        } catch (error) {
            isLoading.value = false;
            showError("Erro ao Criar Arquivo", error.message);
        }
    };

    // Atualizar arquivo
    const updateFileManager = (file, data) => {
        isLoading.value = true;
        error.value = null;

        const fileData = {
            file: data,
            folder_id: file.folder_id ?? null,
        };

        try {
            axios.put(`/drive/unlocked/file/update/${file.id}`, fileData);

            isLoading.value = false;
            closeModal("updateFile");
            showSuccess(
                "Arquivo atualizado",
                `Arquivo atualizado com sucesso!`
            );
            router.reload();
        } catch (error) {
            isLoading.value = false;
            showError("Erro ao atualizar o arquivo", error.message);
        }
    };

    // Upload de arquivo
    const uploadFileManager = async (files, folderId = null) => {
        isLoading.value = true;
        error.value = null;

        const formData = new FormData();
        files.forEach((file) => formData.append("files[]", file));
        formData.append("folder_id", folderId ?? "");

        try {
            const { data } = await axios.post(
                route("tool.drive.upload.file"),
                formData
            );

            isLoading.value = false;

            router.reload();

            closeModal("uploadFile");
            closeModal("add");
            showSuccess("Arquivo Enviado", `Arquivo enviado com sucesso!`);
        } catch (err) {
            isLoading.value = false;
            showError("Erro ao Enviar Arquivo", error.message);
        }
    };

    const renameFileManager = async (newName) => {
        const file = selectedItem.value;
        const fileId = file.id;
        isLoading.value = true;
        error.value = null;

        try {
            await axios.put(`/drive/unlocked/file/rename/${fileId}`, {
                name: newName,
            });

            isLoading.value = false;
            router.reload();
            closeModal("renameFile");
            showSuccess(
                "Arquivo Renomeado",
                `Novo nome do arquivo agora é ${newName}!`
            );
        } catch (error) {
            isLoading.value = false;
            showError("Erro ao Renomear Arquivo", error.message);
        }
    };

    // const archiveFileManager = (file) => {
    //     isLoading.value = true;
    //     error.value = null;

    //     router.put(route('tool.drive.archive.file', file), {
    //         onSuccess: () => {
    //             showSuccess('Arquivado!', `Este arquivo foi arquivado com sucesso!`)
    //         },
    //         onError: (error) => {
    //             showError('Erro ao arquivar', error.message)
    //         }
    //     })
    // };

    const deleteFileManager = async (file) => {
        isLoading.value = true;
        error.value = null;

        try {
            await axios.delete(`/drive/unlocked/file/delete/${file.id}`);

            isLoading.value = false;
            closeModal("deleteFile");
            showSuccess("Arquivo Excluído", "Arquivo excluído com sucesso!");

            if (route().current("tool.drive.get.file")) {
                return router.visit(route("tool.drive.index"));
            }

            router.reload();
        } catch (error) {
            isLoading.value = false;
            showError("Erro ao Excluir Arquivo", error.message);
        }
    };

    const downloadFileManager = async (file) => {
        isLoading.value = true;
        error.value = null;

        try {
            const response = await axios.post(
                `/drive/unlocked/file/download/${file.id}`,
                {},
                { responseType: "blob" }
            );

            const url = window.URL.createObjectURL(new Blob([response.data]));

            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", file.name);
            document.body.appendChild(link);
            link.click();

            link.remove();
            window.URL.revokeObjectURL(url);

            isLoading.value = false;
            showSuccess("Arquivo Baixado", `Arquivo baixado com sucesso!`);
        } catch (err) {
            isLoading.value = false;
            showError("Erro ao Baixar Arquivo", error.message);
        }
    };

    const moveFileToFolderManager = async (file, folder) => {
        isLoading.value = true;
        error.value = null;

        try {
            await axios.put(`/drive/unlocked/file/move/${file.id}`, {
                folder_id: folder.id,
            });

            isLoading.value = false;
            router.reload();
            closeModal("moveFile");
            showSuccess(
                "Arquivo Movido",
                `O arquivo "${file.name}" foi movido para a pasta "${folder.name}".`
            );
        } catch (error) {
            isLoading.value = false;
            showError("Erro ao Mover Arquivo", error.message);
        }
    };

    return {
        isLoading,
        error,
        createFileManager,
        updateFileManager,
        uploadFileManager,
        renameFileManager,
        // archiveFileManager,
        deleteFileManager,
        downloadFileManager,
        moveFileToFolderManager,
    };
}
