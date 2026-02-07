import { DocumentTextIcon, DocumentIcon } from "@heroicons/vue/solid";

export function useFileIcons() {
    const getFileIcon = (item) => {
        // Extrair extensão do nome do arquivo ou usar fileType
        let ext = "";
        if (item.name && item.name.includes(".")) {
            ext = item.name.split(".").pop().toLowerCase();
        } else if (item.fileType) {
            // Mapear fileType para extensão
            const typeMap = {
                "application/pdf": "pdf",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
                    "docx",
            };

            ext = typeMap[item.fileType] || "";
        }

        if (!ext) return DocumentIcon;

        // Documentos suportados: .docx e .pdf
        if (["docx", "pdf", "html"].includes(ext)) {
            return DocumentTextIcon;
        }

        return DocumentIcon;
    };

    const getFileIconClass = (item) => {
        // Extrair extensão do nome do arquivo ou usar fileType
        let ext = "";
        if (item.name && item.name.includes(".")) {
            ext = item.name.split(".").pop().toLowerCase();
        } else if (item.fileType) {
            // Mapear fileType para extensão
            const typeMap = {
                "application/pdf": "pdf",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
                    "docx",
            };
            ext = typeMap[item.fileType] || "";
        }

        if (!ext) return "text-slate-400";

        // Documentos suportados: .docx e .pdf
        if (ext === "pdf") {
            return "text-red-500";
        }

        if (ext === "docx") {
            return "text-blue-500";
        }

        if (ext === "html") {
            return "text-blue-500";
        }

        return "text-slate-400";
    };

    return {
        getFileIcon,
        getFileIconClass,
    };
}
