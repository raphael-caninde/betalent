import "./bootstrap";
import "../css/app.css";

import { createApp, h } from "vue";
import { createInertiaApp } from "@inertiajs/vue3";
import { ZiggyVue } from "../../vendor/tightenco/ziggy/dist/index.js";
import VueTheMask from "vue-the-mask";
import Vue3Toastify from "vue3-toastify";
import "vue3-toastify/dist/index.css";
import money from "v-money3";
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import { usePWAInstallStore } from "./Pages/Landing/pwaInstallStore";
//import ProntuarioNotifications from './components/ProntuarioNotifications.vue';

const appName =
    window.document.getElementsByTagName("title")[0]?.innerText || "Aura Psi";

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => {
        const pages = import.meta.glob("./Pages/**/*.vue", { eager: true });
        return pages[`./Pages/${name}.vue`];
    },
    setup({ el, App, props, plugin }) {
        const app = createApp({ render: () => h(App, props) });

        const pinia = createPinia();
        pinia.use(piniaPluginPersistedstate);

        app.use(plugin);
        app.use(ZiggyVue, Ziggy);
        app.use(Vue3Toastify, { autoClose: 3000 });
        app.use(VueTheMask);
        app.use(money);
        app.use(pinia);
        //app.component('prontuario-notifications', ProntuarioNotifications);

        const pwaStore = usePWAInstallStore(pinia);
        pwaStore.init();

        app.mount(el);
    },
    progress: {
        color: "#a855f7",
    },
});
