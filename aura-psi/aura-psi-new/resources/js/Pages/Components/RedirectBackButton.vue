<script setup>
import { Link } from "@inertiajs/vue3";
import { ArrowLeftIcon } from "@heroicons/vue/solid";
import { computed } from 'vue';
import { usePage } from '@inertiajs/vue3';

// Obtenção das props da página
const page = usePage();
const pageProps = computed(() => page.props);

const props = defineProps({
    // Rota específica para sobrescrever qualquer lógica de retorno
    route: {
        type: String,
        default: null
    },
    // Rota padrão para fallback quando não houver histórico
    defaultPreviousRoute: {
        type: String,
        default: '/'
    },
    // Lista de rotas base para verificar e retornar para a raiz correspondente
    baseRoutes: {
        type: Array,
        default: () => ['finances']
    }
});

// Verifica se a URL é interna (do mesmo domínio)
const isInternalUrl = (url) => {
    try {
        // Se a URL não tem protocolo, assumimos que é interna
        if (!url.includes('://')) return true;
        
        // Comparamos o host da URL com o host atual
        const urlObj = new URL(url);
        return urlObj.host === window.location.host;
    } catch (e) {
        // Se houver erro ao processar a URL, assumimos que é interna por segurança
        return true;
    }
};

// Verifica se deve retornar para a raiz da seção em vez da URL específica
const shouldReturnToBaseRoute = (url) => {
    if (!url) return false;
    
    return props.baseRoutes.some(baseRoute => 
        url.includes(baseRoute)
    );
};

// Retorna a rota raiz correspondente ou a URL original
const getBaseRouteOrOriginal = (url) => {
    for (const baseRoute of props.baseRoutes) {
        if (url.includes(baseRoute)) {
            return `/${baseRoute}`;
        }
    }
    return url;
};

// Função para retornar a URL anterior, com fallback conforme necessário
const previousUrl = computed(() => {
    // 1. Prioridade para a rota explicitamente definida via prop
    if (props.route) {
        return props.route;
    }

    const currentUrl = window.location.href;
    const previous = pageProps.value.previous;

    // 2. Usa a URL anterior se existir, for diferente da atual e for interna
    if (previous && previous !== currentUrl && isInternalUrl(previous)) {
        // Verifica se precisa navegar para a raiz da seção
        return shouldReturnToBaseRoute(previous) 
            ? getBaseRouteOrOriginal(previous) 
            : previous;
    }

    // 3. Fallback para a rota padrão
    return props.defaultPreviousRoute;
});
</script>

<template>
    <div class="flex items-center">
        <Link 
            :href="previousUrl" 
            class="rounded-full bg-gray-200 dark:bg-dark-eval-1 p-2 dark:hover:bg-dark-eval-2 hover:bg-gray-300 transition duration-300"
            title="Voltar"
        >
            <ArrowLeftIcon class="size-5 text-gray-500 dark:text-gray-400"/>
        </Link>
    </div>
</template>
