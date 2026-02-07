import { ref, reactive, computed } from 'vue';

/**
 * @fileoverview
 * Singleton global para o estado de modais. Garante que a aplicação inteira compartilhe o mesmo controle,
 * permitindo navegação, dados dinâmicos e UX consistente sem prop drilling.
 */

/**
 * Pilha de modais para suportar modais aninhados.
 * Cada item contém { name, data } do modal.
 * Definido fora do composable para garantir o padrão singleton/global.
 */
const modalStack = ref([]);

/**
 * Nome do modal ativo no momento, ou null se nenhum estiver aberto.
 * Computed baseado no topo da pilha.
 */
const activeModal = computed(() => {
    return modalStack.value.length > 0
        ? modalStack.value[modalStack.value.length - 1].name
        : null;
});

/**
 * Objeto reativo para os dados do modal atual.
 * Referência direta ao objeto de dados do modal ativo para permitir mutação.
 */
const modalData = reactive({});

/**
 * Composable para abrir, fechar e consultar o estado de modais globais.
 *
 * @module useModalManager
 */
export function useModalManager() {

    /**
     * Computed para saber se qualquer modal está aberto (usado em overlays, ESC global etc).
     */
    const isAnyModalOpen = computed(() => modalStack.value.length > 0);

    /**
     * Checa se um modal específico está aberto (útil para múltiplos modais).
     * @param {string} modalName
     */
    const isModalOpen = (modalName) => {
        return activeModal.value === modalName;
    };

    /**
     * Abre um modal e injeta seus dados.
     * Adiciona o modal à pilha, permitindo modais aninhados.
     * @param {string} modalName
     * @param {object} [payload={}]
     */
    const openModal = (modalName, payload = {}) => {
        // Salva os dados atuais se há um modal ativo
        if (modalStack.value.length > 0) {
            const currentModal = modalStack.value[modalStack.value.length - 1];
            // Faz uma cópia dos dados atuais para preservar o estado
            currentModal.data = { ...modalData };
        }

        // Limpa os dados atuais
        for (const key in modalData) {
            delete modalData[key];
        }

        // Adiciona os novos dados
        Object.assign(modalData, payload);

        // Adiciona à pilha com uma cópia independente dos dados
        modalStack.value.push({
            name: modalName,
            data: { ...payload }
        });
    };

    /**
     * Fecha o modal atual (topo da pilha).
     * Se houver modais anteriores na pilha, retorna ao anterior.
     */
    const closeModal = () => {
        if (modalStack.value.length > 0) {
            modalStack.value.pop();

            // Limpa os dados atuais
            for (const key in modalData) {
                delete modalData[key];
            }

            // Se ainda há modais na pilha, restaura os dados do anterior
            if (modalStack.value.length > 0) {
                const previousModal = modalStack.value[modalStack.value.length - 1];
                // Faz uma cópia dos dados para evitar referências compartilhadas
                Object.assign(modalData, { ...previousModal.data });
            }
        }
    };

    /**
     * Fecha todos os modais de uma vez.
     * Útil para reset completo ou navegação.
     */
    const closeAllModals = () => {
        modalStack.value = [];

        // Limpa todos os dados
        for (const key in modalData) {
            delete modalData[key];
        }
    };

    /**
     * Retorna quantos modais estão abertos na pilha.
     */
    const modalCount = computed(() => modalStack.value.length);

    return {
        activeModal,
        modalData,
        modalStack,
        openModal,
        closeModal,
        closeAllModals,
        isModalOpen,
        isAnyModalOpen,
        modalCount,
    };
}
