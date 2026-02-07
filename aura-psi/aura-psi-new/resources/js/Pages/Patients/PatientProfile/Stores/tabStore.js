import { defineStore } from 'pinia';

export const useTabsStore = defineStore('tabs', {
    // O 'state' é uma função que retorna o estado inicial
    state: () => ({
        /**
         * Mantém o nome da aba ativa.
         * 'Geral' é a aba padrão ao carregar a página.
         */
        activeTab: 'Geral', 
    }),

    // As 'actions' são métodos que alteram o estado
    actions: {
        /**
         * Define a aba ativa.
         * @param {string} tabName - O nome da aba para ativar.
         */
        setTab(tabName) {
            this.activeTab = tabName;
        },
    },
});