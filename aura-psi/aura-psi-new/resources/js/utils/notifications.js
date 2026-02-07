import { ref } from 'vue';

/**
 * @fileoverview
 * Sistema global de notificações da plataforma.
 * Permite que qualquer parte da aplicação dispare notificações centralizadas na UI.
 */

/**
 * Lista reativa de notificações exibidas globalmente.
 * É singleton: definida fora do composable para que toda a aplicação compartilhe o mesmo estado.
 *
 * @type {import('vue').Ref<Array<{id: number, title:string, message: string, type: 'info'|'success'|'error'|'warning'}>>}
 */
const notifications = ref([]);

/**
 * Composable para publicar e remover notificações globais da plataforma.
 *
 * @module useNotifications
 */
export function useNotifications() {

    /**
     * Publica uma notificação na UI.
     * Ela é removida automaticamente após o tempo especificado.
     * Use esse método em qualquer lugar da aplicação para acionar banners/toasts globais.
     * 
     * @param {string} title - Título da mensagem.
     * @param {string} message - Mensagem a ser exibida.
     * @param {'info'|'success'|'error'|'warning'} [type='info'] - Nível/severidade visual.
     * @param {number} [duration=7000] - Tempo de exibição em ms (padrão: 7s).
     */
    const showNotification = (title, message, type = 'info', duration = 7000) => {
        // Gera um ID único (timestamp + random) para controle e remoção
        const id = Date.now() + Math.random();

        notifications.value.push({ id, title, message, type });

        // Remove automaticamente após o tempo de duração
        setTimeout(() => {
            removeNotification(id);
        }, duration);
    };

    /**
     * Remove uma notificação pelo seu ID.
     * Útil para fechar notificações antes do timeout, via ação do usuário.
     *
     * @param {number} id - ID gerado na criação da notificação.
     */
    const removeNotification = (id) => {
        notifications.value = notifications.value.filter(n => n.id !== id);
    };

    /**
     * Atalhos para tipos específicos de notificação
     */
    const showSuccess = (title, message, duration) => showNotification(title, message, 'success', duration);
    const showError = (title, message, duration) => showNotification(title, message, 'error', duration);
    const showWarning = (title, message, duration) => showNotification(title, message, 'warning', duration);
    const showInfo = (title, message, duration) => showNotification(title, message, 'info', duration);

    return {
        notifications,
        showNotification,
        showSuccess,
        showError,
        showWarning,
        showInfo,
        removeNotification
    };
}