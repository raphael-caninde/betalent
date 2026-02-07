<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { toast } from 'vue3-toastify';

// Componentes e Ícones
import InputError from '@/Components/FormComponentes/InputError.vue';
import Label from '@/Components/FormComponentes/Label.vue';
import Input from '@/Components/FormComponentes/Input.vue';
import { LocationMarkerIcon, XIcon, SearchIcon, ChevronDownIcon, CheckIcon } from "@heroicons/vue/outline";
import InputIconWrapper from './InputIconWrapper.vue';

// --- Props e Emits ---
// Usando v-model para two-way data binding com o componente pai
const props = defineProps({
    state: String, // v-model:state
    city: String,  // v-model:city
    stateError: String,
    cityError: String,
});

const emit = defineEmits(['update:state', 'update:city', 'citySelected']);

// --- Estado Interno do Componente ---
const estados = ref([]);
const cidades = ref([]);

const estadoDropdownOpen = ref(false);
const cidadeDropdownOpen = ref(false);

const stateSearch = ref('');
const citySearch = ref('');

const isLoadingEstados = ref(false);
const isLoadingCidades = ref(false);

const estadoDropdownRef = ref(null);
const cidadeDropdownRef = ref(null);
const estadoSearchRef = ref(null);
const cidadeSearchRef = ref(null);

const selectedEstado = ref(null);
const selectedCidade = ref(null);

const estadoDropdownStyle = ref({});
const cidadeDropdownStyle = ref({});

// --- Funções Auxiliares ---
function normalize(str = "") {
    return str.toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

// --- Lógica de Carregamento e Filtragem ---
const carregarEstados = async () => {
    if (estados.value.length > 0) return;
    isLoadingEstados.value = true;
    try {
        const r = await fetch("https://servicodados.ibge.gov.br/api/v1/localidades/estados");
        const data = await r.json();
        estados.value = Array.isArray(data) ? data.sort((a, b) => a.nome.localeCompare(b.nome)) : [];
        
        // CORREÇÃO: Após carregar estados, verifica se precisa atualizar o selectedEstado
        if (props.state && !selectedEstado.value) {
            selectedEstado.value = estados.value.find(e => e.sigla === props.state) || null;
        }
    } catch (error) {
        toast.error("Erro ao carregar estados");
    } finally {
        isLoadingEstados.value = false;
    }
};

const carregarCidades = async (stateUf) => {
    if (!stateUf) {
        cidades.value = [];
        return;
    }
    isLoadingCidades.value = true;
    try {
        const uf = estados.value.find(e => e.sigla === stateUf);
        if (!uf?.id) return;
        const r = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf.id}/municipios`);
        const data = await r.json();
        cidades.value = Array.isArray(data) ? data.sort((a, b) => a.nome.localeCompare(b.nome)) : [];
        
        // CORREÇÃO: Após carregar cidades, verifica se precisa atualizar o selectedCidade
        if (props.city && !selectedCidade.value && cidades.value.length > 0) {
            selectedCidade.value = cidades.value.find(c => c.nome === props.city) || null;
        }
    } catch (error) {
        toast.error("Erro ao carregar cidades");
    } finally {
        isLoadingCidades.value = false;
    }
};

const filteredEstados = computed(() => {
    const q = normalize(stateSearch.value);
    if (!q) return estados.value.slice(0, 50);
    return estados.value.filter(e => normalize(e.nome).includes(q) || normalize(e.sigla).includes(q)).slice(0, 50);
});

const filteredCidades = computed(() => {
    const q = normalize(citySearch.value);
    if (!q) return cidades.value.slice(0, 50);
    return cidades.value.filter(c => normalize(c.nome).includes(q)).slice(0, 50);
});

// --- Funções de Seleção ---
const selectEstado = (estado) => {
    emit('update:state', estado.sigla);
    estadoDropdownOpen.value = false;
    stateSearch.value = '';
    emit('update:city', ''); // Limpa a cidade ao trocar de estado
};

const selectCidade = (cidade) => {
    emit('update:city', cidade.nome);
    cidadeDropdownOpen.value = false;
    citySearch.value = '';
    emit('citySelected', cidade); // Emite o objeto completo para o pai
};

const clearEstado = () => {
    emit('update:state', '');
    emit('update:city', '');
    estadoDropdownOpen.value = false;
};

const clearCidade = () => {
    emit('update:city', '');
    cidadeDropdownOpen.value = false;
};

// --- Lógica dos Dropdowns (UI/UX) ---
const calculateDropdownPosition = (triggerElement) => {
    if (!triggerElement) return {};
    const rect = triggerElement.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const dropdownMaxHeight = 280;
    let style = { position: 'fixed', left: `${rect.left}px`, width: `${rect.width}px`, zIndex: 60 };
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    if (spaceBelow >= dropdownMaxHeight || spaceBelow >= spaceAbove) {
        style.top = `${rect.bottom + 4}px`;
        style.maxHeight = `${Math.min(dropdownMaxHeight, spaceBelow - 20)}px`;
    } else {
        style.bottom = `${viewportHeight - rect.top + 4}px`;
        style.maxHeight = `${Math.min(dropdownMaxHeight, spaceAbove - 20)}px`;
    }
    return style;
};

const updateDropdownPosition = (type) => {
    if (type === 'estado' && estadoDropdownOpen.value && estadoDropdownRef.value) {
        estadoDropdownStyle.value = calculateDropdownPosition(estadoDropdownRef.value);
    } else if (type === 'cidade' && cidadeDropdownOpen.value && cidadeDropdownRef.value) {
        cidadeDropdownStyle.value = calculateDropdownPosition(cidadeDropdownRef.value);
    }
};

const handleKeydown = (e, type) => {
    if (e.key === 'Escape') {
        type === 'estado' ? (estadoDropdownOpen.value = false) : (cidadeDropdownOpen.value = false);
    }
    if (e.key === 'Enter') {
        if (type === 'estado' && filteredEstados.value.length === 1) {
            e.preventDefault();
            selectEstado(filteredEstados.value[0]);
        } else if (type === 'cidade' && filteredCidades.value.length === 1) {
            e.preventDefault();
            selectCidade(filteredCidades.value[0]);
        }
    }
};

const handleClickOutside = (event) => {
    if (estadoDropdownRef.value && !estadoDropdownRef.value.contains(event.target)) estadoDropdownOpen.value = false;
    if (cidadeDropdownRef.value && !cidadeDropdownRef.value.contains(event.target)) cidadeDropdownOpen.value = false;
};

// CORREÇÃO: Função melhorada para focar na busca
const focusSearch = async (type) => {
    if (type === 'estado') {
        estadoDropdownOpen.value = true;
        await nextTick();
        estadoSearchRef.value?.focus({ preventScroll: true });
    } else if (type === 'cidade' && props.state) {
        // Remove a verificação de isLoadingCidades que impedia a abertura
        cidadeDropdownOpen.value = true;
        
        // Se as cidades não estão carregadas, carrega primeiro
        if (cidades.value.length === 0 && !isLoadingCidades.value) {
            await carregarCidades(props.state);
        }
        
        await nextTick();
        // Só foca no campo de busca se não estiver carregando
        if (!isLoadingCidades.value) {
            cidadeSearchRef.value?.focus({ preventScroll: true });
        }
    }
};

// --- Watchers para reagir a mudanças ---
watch(() => props.state, async (newState, oldState) => {
    // CORREÇÃO: Aguarda os estados estarem carregados antes de tentar encontrar
    if (newState && estados.value.length === 0) {
        await carregarEstados();
    }
    
    // Atualiza o objeto 'selectedEstado' para exibição
    selectedEstado.value = newState ? estados.value.find(e => e.sigla === newState) : null;
    
    // Carrega cidades quando o estado muda
    if (newState !== oldState) {
        selectedCidade.value = null;
        // CORREÇÃO: Se o dropdown da cidade está aberto, fecha primeiro
        if (cidadeDropdownOpen.value) {
            cidadeDropdownOpen.value = false;
        }
        if (newState) {
            await carregarCidades(newState);
            // Se há uma cidade nas props após carregar, seleciona ela
            if (props.city && cidades.value.length > 0) {
                selectedCidade.value = cidades.value.find(c => c.nome === props.city) || null;
            }
        } else {
            cidades.value = [];
        }
    }
});

watch(() => props.city, async (newCity) => {
    // CORREÇÃO: Se não há cidade, limpa a seleção
    if (!newCity) {
        selectedCidade.value = null;
        return;
    }
    
    // Se há um estado mas as cidades não foram carregadas ainda, carrega primeiro
    if (props.state && cidades.value.length === 0) {
        await carregarCidades(props.state);
    }
    
    // Atualiza o objeto 'selectedCidade' para exibição
    if (cidades.value.length > 0) {
        selectedCidade.value = cidades.value.find(c => c.nome === newCity) || null;
    }
});

// CORREÇÃO: Watch melhorado para o dropdown de cidade
watch(cidadeDropdownOpen, async (isOpen) => {
    const func = () => updateDropdownPosition('cidade');
    if (isOpen) {
        // Se está abrindo e há um estado mas não há cidades carregadas
        if (props.state && cidades.value.length === 0 && !isLoadingCidades.value) {
            await carregarCidades(props.state);
        }
        
        nextTick(() => {
            func();
            window.addEventListener('scroll', func, true);
            window.addEventListener('resize', func);
            
            // Foca no campo de busca após o dropdown estar posicionado
            if (!isLoadingCidades.value) {
                cidadeSearchRef.value?.focus({ preventScroll: true });
            }
        });
    } else {
        window.removeEventListener('scroll', func, true);
        window.removeEventListener('resize', func);
    }
});

watch(estadoDropdownOpen, (isOpen) => {
    const func = () => updateDropdownPosition('estado');
    if (isOpen) {
        nextTick(() => {
            func();
            window.addEventListener('scroll', func, true);
            window.addEventListener('resize', func);
        });
    } else {
        window.removeEventListener('scroll', func, true);
        window.removeEventListener('resize', func);
    }
});

// CORREÇÃO: Watch adicional para focar no campo quando o carregamento termina
watch(isLoadingCidades, (isLoading) => {
    if (!isLoading && cidadeDropdownOpen.value) {
        nextTick(() => {
            cidadeSearchRef.value?.focus({ preventScroll: true });
        });
    }
});

// --- Ciclo de Vida ---
onMounted(async () => {
    await carregarEstados();
    
    // CORREÇÃO: Inicializa os objetos selecionados após carregar os dados
    if (props.state && estados.value.length > 0) {
        selectedEstado.value = estados.value.find(e => e.sigla === props.state) || null;
        
        // Se há um estado e uma cidade nas props, carrega as cidades
        if (props.city) {
            await carregarCidades(props.state);
            if (cidades.value.length > 0) {
                selectedCidade.value = cidades.value.find(c => c.nome === props.city) || null;
            }
        }
    }
    
    document.addEventListener('click', handleClickOutside, true);
});

onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside, true);
});

</script>

<template>
    <!-- Campo de Estado -->
    <div class="space-y-2">
        <Label for="estado" value="Estado" />
        <div ref="estadoDropdownRef" @click="focusSearch('estado')" class="relative w-full cursor-pointer border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-eval-1 text-gray-900 dark:text-white focus-within:ring-2 focus-within:ring-aura_blue-main focus-within:border-transparent">
            <div class="flex items-center p-2.5">
                <LocationMarkerIcon class="w-5 h-5 text-gray-400 mr-2 flex-shrink-0" />
                <span class="flex-grow text-sm">
                    <template v-if="selectedEstado">{{ selectedEstado.nome }} ({{ selectedEstado.sigla }})</template>
                    <template v-else><span class="text-gray-500 dark:text-gray-400">Selecione um estado</span></template>
                </span>
                <div class="flex items-center gap-1">
                    <button v-if="selectedEstado" @click.stop="clearEstado" class="p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded" type="button"><XIcon class="w-4 h-4 text-gray-400" /></button>
                    <ChevronDownIcon class="w-4 h-4 text-gray-400 transition-transform duration-200" :class="{ 'rotate-180': estadoDropdownOpen }" />
                </div>
            </div>
        </div>
        <InputError class="mt-2" :message="stateError" />
    </div>

    <!-- Campo de Cidade -->
    <div class="space-y-2">
        <Label for="cidade" value="Cidade" />
        <!-- CORREÇÃO: Removida a verificação isLoadingCidades do cursor -->
        <div ref="cidadeDropdownRef" @click="focusSearch('cidade')" class="relative w-full border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-eval-1 text-gray-900 dark:text-white focus-within:ring-2 focus-within:ring-aura_blue-main focus-within:border-transparent" :class="{ 'opacity-50 cursor-not-allowed': !props.state, 'cursor-pointer': props.state }">
            <div class="flex items-center p-2.5">
                <LocationMarkerIcon class="w-5 h-5 text-gray-400 mr-2 flex-shrink-0" />
                <span class="flex-grow text-sm">
                    <template v-if="selectedCidade">{{ selectedCidade.nome }}</template>
                    <template v-else><span class="text-gray-500 dark:text-gray-400">{{ !props.state ? 'Selecione um estado' : 'Selecione uma cidade' }}</span></template>
                </span>
                <div class="flex items-center gap-1">
                    <div v-if="isLoadingCidades" class="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-aura_blue-main"></div>
                    <button v-else-if="selectedCidade" @click.stop="clearCidade" class="p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded" type="button"><XIcon class="w-4 h-4 text-gray-400" /></button>
                    <ChevronDownIcon class="w-4 h-4 text-gray-400 transition-transform duration-200" :class="{ 'rotate-180': cidadeDropdownOpen }" />
                </div>
            </div>
        </div>
        <InputError class="mt-2" :message="cityError" />
    </div>

    <!-- Teleports para os Dropdowns -->
    <Teleport to="body">
        <div v-show="estadoDropdownOpen" :style="estadoDropdownStyle" class="bg-white dark:bg-dark-eval-1 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg overflow-hidden flex flex-col">
            <div class="p-2 border-b border-gray-200 dark:border-gray-600">
                <div class="relative">
                    <InputIconWrapper>
                        <SearchIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            withIcon 
                            class="w-full"
                            ref="estadoSearchRef" 
                            v-model="stateSearch" 
                            @keydown="handleKeydown($event, 'estado')"
                            type="text" 
                            placeholder="Buscar estado..." 
                        />
                    </InputIconWrapper>
                </div>
            </div>
            <div class="overflow-y-auto">
                <div v-if="isLoadingEstados" class="p-3 text-sm text-gray-500 dark:text-gray-400 text-center">Carregando...</div>
                <div v-else-if="filteredEstados.length === 0" class="p-3 text-sm text-gray-500 dark:text-gray-400 text-center">Nenhum estado</div>
                <template v-else>
                    <button v-for="estado in filteredEstados" :key="estado.id" @click="selectEstado(estado)" class="w-full text-left px-3 py-2 text-sm dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center justify-between" 
                    :class="{'bg-indigo-200 dark:bg-indigo-600 text-aura_blue-main dark:text-aura_blue-light': selectedEstado?.id === estado.id }">
                        <span>{{ estado.nome }} ({{ estado.sigla }})</span>
                        <CheckIcon v-if="selectedEstado?.id === estado.id" class="w-4 h-4 text-white" />
                    </button>
                </template>
            </div>
        </div>
    </Teleport>

    <Teleport to="body">
        <!-- CORREÇÃO: Condição de exibição melhorada -->
        <div v-show="cidadeDropdownOpen && props.state" :style="cidadeDropdownStyle" class="bg-white dark:bg-dark-eval-1 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg overflow-hidden flex flex-col">
            <div class="p-2 border-b border-gray-200 dark:border-gray-600">
                <div class="relative">
                    <InputIconWrapper>
                        <SearchIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            withIcon 
                            class="w-full"
                            ref="cidadeSearchRef" 
                            v-model="citySearch" 
                            @keydown="handleKeydown($event, 'cidade')" 
                            type="text" 
                            placeholder="Buscar cidade..." 
                        />
                    </InputIconWrapper>
                </div>
            </div>
            <div class="overflow-y-auto">
                <!-- CORREÇÃO: Adiciona estado de carregamento -->
                <div v-if="isLoadingCidades" class="p-3 text-sm text-gray-500 dark:text-gray-400 text-center">Carregando cidades...</div>
                <div v-else-if="filteredCidades.length === 0" class="p-3 text-sm text-gray-500 dark:text-gray-400 text-center">Nenhuma cidade encontrada</div>
                <template v-else>
                    <button v-for="cidade in filteredCidades" :key="cidade.id" @click="selectCidade(cidade)" class="w-full text-left px-3 py-2 text-sm dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center justify-between" 
                    :class="{'bg-indigo-200 dark:bg-indigo-600 text-aura_blue-main dark:text-aura_blue-light': selectedCidade?.id === cidade.id}">
                        <span>{{ cidade.nome }}</span>
                        <CheckIcon v-if="selectedCidade?.id === cidade.id" class="w-4 h-4 text-white" />
                    </button>
                </template>
            </div>
        </div>
    </Teleport>
</template>