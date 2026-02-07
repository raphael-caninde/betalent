import { ref } from "vue";
import { router } from "@inertiajs/vue3";
import { useNotifications } from "@/utils/notifications";
import { useModalManager } from "../useModalManager";
import axios from "axios";

export function useFolderManager() {
    const isLoading = ref(false);
    const error = ref(null);
    const { showError, showSuccess } = useNotifications();
    const { closeModal } = useModalManager();

    const createFolderManager = async (formData) => {
        isLoading.value = true;

        try {
            const data = {
                name: formData.name,
                parent_id: formData.parentId,
            };

            await axios.post("/drive/unlocked/folder/store", data);

            setTimeout(() => {
                closeModal("createFolder");
                closeModal("add");

                router.reload();

                isLoading.value = false;
                showSuccess("Pasta Criada", `Pasta criada com sucesso!`);
            }, 1000);
        } catch (error) {
            isLoading.value = false;
            showError("Erro ao Criar Pasta", error.message);
        }
    };

    const renameFolderManager = async (folder, newName) => {
        isLoading.value = true;
        error.value = null;

        try {
            await axios.put(`/drive/unlocked/folder/rename/${folder.id}`, {
                name: newName,
            });

            isLoading.value = false;

            router.reload();

            closeModal("renameFolder");
            showSuccess(
                "Pasta Renomeada",
                `Novo nome da pasta agora é ${newName}!`
            );
        } catch (error) {
            isLoading.value = false;
            showError("Erro ao Renomear Pasta", error.message);
        }
    };

    // const archiveFolderManager = (folder) => {
    //     isLoading.value = true;
    //     error.value = null;

    //     router.put(route('tool.drive.archive.folder', folder), {
    //         onSuccess: () => {
    //             showSuccess('Arquivado!', `Esta pasta foi arquivada com sucesso!`)
    //             closeModal('archiveFolder')
    //         },
    //         onError: (error) => {
    //             showError('Erro ao arquivar', error.message)
    //         }
    //     })
    // };

    const deleteFolderManager = async (folderId) => {
        isLoading.value = true;
        error.value = null;

        try {
            await axios.delete(`/drive/unlocked/folder/delete/${folderId}`);

            closeModal("deleteFolder");

            router.reload();

            isLoading.value = false;
            showSuccess("Pasta Excluída", `Pasta excluída com sucesso!`);
        } catch (error) {
            isLoading.value = false;
            showError("Erro ao Excluir Pasta", error.message);
        }
    };

    const downloadFolderManager = async (folder) => {
        isLoading.value = true;
        error.value = null;

        try {
            const response = await axios.post(
                `/drive/unlocked/folder/download/${folder.id}`,
                {},
                { responseType: "blob" }
            );

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;

            const contentDisposition = response.headers["content-disposition"];
            let fileName = folder.name + ".zip";
            if (contentDisposition) {
                const match = contentDisposition.match(/filename="?(.+)"?/);
                if (match && match[1]) fileName = match[1];
            }

            link.setAttribute("download", fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();

            isLoading.value = false;
            showSuccess("Pasta Baixada", `Pasta baixada com sucesso!`);
        } catch (error) {
            isLoading.value = false;
            showError(
                "Erro ao Baixar Pasta",
                error.response?.data || error.message
            );
        }
    };

    return {
        isLoading,
        error,
        createFolderManager,
        renameFolderManager,
        // archiveFolderManager,
        deleteFolderManager,
        downloadFolderManager,
    };
}
