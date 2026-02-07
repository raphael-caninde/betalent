import { defineStore } from "pinia";
import { ref } from "vue";
import { toast } from "vue3-toastify";

export const usePWAInstallStore = defineStore("pwaInstall", () => {
    const installPrompt = ref(null);
    const installationStatus = ref({
        installable: false,
        installed: false,
        supported: "serviceWorker" in navigator && "PushManager" in window,
    });

    function checkIfInstalled() {
        const isStandalone =
            window.matchMedia("(display-mode: standalone)").matches ||
            window.navigator.standalone === true;

        installationStatus.value.installed = isStandalone;

        if (!isStandalone && installationStatus.value.supported) {
            installationStatus.value.installable = true;
        }
    }

    function init() {
        checkIfInstalled();

        window.addEventListener("beforeinstallprompt", (event) => {
            event.preventDefault();
            installPrompt.value = event;
            installationStatus.value.installable = true;
        });

        window.addEventListener("appinstalled", () => {
            installationStatus.value.installed = true;
            installationStatus.value.installable = false;
            installPrompt.value = null;
        });
    }

    const installPWA = async () => {
        if (!installPrompt.value) {
            toast.info(
                "O aplicativo já está instalado ou a instalação automática não está disponível. Siga as instruções abaixo para instalar manualmente."
            );

            return;
        }

        installPrompt.value.prompt();
        const choiceResult = await installPrompt.value.userChoice;

        if (choiceResult.outcome === "accepted") {
            toast.success("Aplicativo instalado com sucesso!");
        } else {
            toast.info("Instalação cancelada pelo usuário.");
        }
    };

    return { installPrompt, installationStatus, init, installPWA };
});
