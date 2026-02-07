<script setup>
import Button from "@/Components/Button.vue";
import LandingPage from "@/Layouts/LandingPage.vue";
import { CheckCircleIcon } from "@heroicons/vue/solid";
import { storeToRefs } from "pinia";
import { usePWAInstallStore } from "./pwaInstallStore";
import { onMounted, onUnmounted, ref } from "vue";

const isMobile = ref(false);

const pwaStore = usePWAInstallStore();
const { installationStatus } = storeToRefs(pwaStore);

const installPWA = () => {
    pwaStore.installPWA();
};

const handleResize = () => {
    isMobile.value = window.innerWidth < 768;
};

onMounted(() => {
    handleResize();
    window.addEventListener("resize", handleResize);
});

onUnmounted(() => {
    window.removeEventListener("resize", handleResize);
});
</script>

<template>
    <LandingPage title="Baixe o Aplicativo">
        <div
            class="py-24 bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800"
        >
            <div class="max-w-6xl mx-auto px-6 pt-20">
                <!-- Cabeçalho -->
                <div class="text-center mb-16">
                    <h1
                        class="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-900 to-indigo-600 inline-block text-transparent bg-clip-text"
                    >
                        Nem sempre dá para abrir o computador...
                    </h1>
                    <p
                        class="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto"
                    >
                        Aliás, você precisa mesmo estar na frente do computador?
                    </p>
                </div>

                <!-- Conteúdo Principal -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <!-- Coluna da Imagem -->
                    <div class="relative">
                        <div class="relative mx-auto max-w-xs">
                            <div class="relative z-10">
                                <div
                                    class="bg-gray-900 rounded-[60px] p-2 shadow-xl"
                                >
                                    <!-- Notch do iPhone -->
                                    <div
                                        class="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-7 bg-gray-900 rounded-b-3xl z-20 flex justify-center items-end pb-1"
                                    >
                                        <div
                                            class="w-16 h-1 bg-gray-800 rounded-full"
                                        ></div>
                                    </div>

                                    <!-- Tela -->
                                    <div
                                        class="relative bg-white dark:bg-gray-800 rounded-[52px] overflow-hidden h-[600px]"
                                    >
                                        <img
                                            src="/images/splash/aura-splash-640x1136.png"
                                            alt="Aura App"
                                            class="w-full h-full object-cover flex-shrink-0"
                                        />
                                    </div>
                                </div>
                            </div>

                            <!-- Efeito de Sombra/Reflexo -->
                            <div
                                class="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[80%] h-[20px] bg-black/20 dark:bg-black/40 blur-xl rounded-full"
                            ></div>
                            <!-- Círculos Decorativos -->
                            <div
                                class="absolute -z-10 top-1/4 -left-16 w-32 h-32 bg-indigo-100 dark:bg-indigo-900/20 rounded-full blur-xl"
                            ></div>
                            <div
                                class="absolute -z-10 bottom-1/3 -right-12 w-24 h-24 bg-blue-100 dark:bg-blue-900/20 rounded-full blur-xl"
                            ></div>
                        </div>
                    </div>

                    <!-- Coluna de Download -->
                    <div class="pt-12 sm:pt-0 space-y-8">
                        <div class="space-y-4">
                            <h2
                                class="w-full text-center text-3xl font-bold text-gray-900 dark:text-white"
                            >
                                Acesse tudo em qualquer lugar
                            </h2>
                            <p class="text-gray-600 dark:text-gray-400">
                                Com o aplicativo da Aura, você tem acesso à sua
                                agenda, pagamentos e prontuários onde quer que
                                esteja. Tudo isso sem precisar estar na frente
                                do computador.
                            </p>
                        </div>
                        <!-- Botão de Instalação -->
                        <Button
                            v-if="!installationStatus.installed"
                            @click="installPWA"
                            variant="primary"
                            class="w-full"
                        >
                            <p class="w-full text-center">
                                Instalar Aplicativo
                            </p>
                        </Button>

                        <!-- Mensagem de app já instalado -->
                        <div
                            v-else
                            class="flex items-center justify-center gap-1"
                        >
                            <p class="text-gray-600 dark:text-gray-400">
                                Aplicativo instalado
                            </p>
                            <CheckCircleIcon class="w-6 h-6 text-green-500" />
                        </div>

                        <div
                            v-if="isMobile"
                            class="bg-blue-50 dark:bg-gray-800 p-4 rounded-lg text-gray-800 dark:text-gray-200 text-sm leading-relaxed flex flex-col gap-2"
                        >
                            <h3
                                class="w-full text-base font-bold text-gray-900 dark:text-white"
                            >
                                Caso tenha problemas na instalação, adicione o
                                app manualmente:
                            </h3>

                            <!-- Mensagem IOS -->
                            <div>
                                <p class="font-semibold mb-2">
                                    📱 Como instalar no iPhone (Safari ou
                                    Chrome):
                                </p>
                                <ol class="list-decimal ml-5 space-y-1">
                                    <li>
                                        Abra este site no
                                        <strong>Safari</strong> ou
                                        <strong>Chrome</strong>.
                                    </li>
                                    <li>
                                        Toque no ícone
                                        <strong>Compartilhar</strong> ⬆️ (caixa
                                        com seta para cima).
                                    </li>
                                    <li>
                                        Role para baixo e toque em
                                        <strong
                                            >Adicionar à Tela de Início</strong
                                        >.
                                    </li>
                                    <li>Confirme e pronto 🎉</li>
                                </ol>
                            </div>

                            <div>
                                <p class="font-semibold mb-2">
                                    📱 Como instalar no Android:
                                </p>
                                <ol class="list-decimal ml-5 space-y-1">
                                    <li>
                                        Abra este site no
                                        <strong>Chrome</strong>.
                                    </li>
                                    <li>
                                        Toque no menu <strong>⋮</strong> (canto
                                        superior direito).
                                    </li>
                                    <li>
                                        Selecione
                                        <strong>Adicionar à Tela inicial</strong
                                        >.
                                    </li>
                                    <li>Confirme e pronto 🎉</li>
                                </ol>
                            </div>
                        </div>

                        <div
                            v-else
                            class="bg-blue-50 dark:bg-gray-800 p-4 rounded-lg text-gray-800 dark:text-gray-200 text-sm leading-relaxed flex flex-col gap-2"
                        >
                            <h3
                                class="w-full text-base font-bold text-gray-900 dark:text-white"
                            >
                                Caso não consiga instalar automaticamente, siga
                                as instruções abaixo:
                            </h3>

                            <div>
                                <p class="font-semibold mb-2">
                                    💻 No Chrome / Edge (Desktop):
                                </p>
                                <ol class="list-decimal ml-5 space-y-1">
                                    <li>
                                        Abra este site no
                                        <strong>Chrome</strong> ou
                                        <strong>Edge</strong>.
                                    </li>
                                    <li>
                                        Clique no ícone de
                                        <strong>Instalar</strong> 📥 na barra de
                                        endereços.
                                    </li>
                                    <li>
                                        Se não aparecer, clique no menu
                                        <strong>⋮</strong>
                                    </li>
                                    <li>
                                        Clique em Transmitir, Salvar e
                                        Compartilhar ->
                                        <strong>Instalar Aura Psi…</strong>.
                                    </li>
                                    <li>Confirme e pronto 🎉</li>
                                </ol>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </LandingPage>
</template>

<style scoped>
.bg-clip-text {
    -webkit-background-clip: text;
    background-clip: text;
}
</style>
