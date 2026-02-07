import { ref, watch, onMounted, onBeforeUnmount, nextTick, computed } from 'vue';
import { usePage } from '@inertiajs/vue3';

/**
 * Composable para busca de pacientes com autocomplete, filtro reativo e navegação por teclado.
 *
 * @param {Ref<HTMLElement>} inputWrapper - Ref para o elemento input que ancora o dropdown.
 * @returns {object} - API e estados para integração com campos de busca/autocomplete.
 */
export function usePatientSearch(inputWrapper) {
    const page = usePage();

    // Estado de controle para busca, resultados e interface
    const searchQuery = ref('');
    const patients = ref([]);
    const loading = ref(false);
    const selectedIndex = ref(-1);
    const showDropdown = ref(false);
    const dropdownPosition = ref({ top: 0, left: 0, width: 0 });
    let debounceTimeout = null;

    // Atualiza a lista de pacientes filtrados (reativo ao searchQuery)
    const filteredPatients = computed(() => {
        if (!searchQuery.value) return [];
        return page.props.patients.filter(p =>
            p.name.toLowerCase().includes(searchQuery.value.toLowerCase())
        );
    });

    // Gerencia busca reativa e debounce para UX responsiva
    watch(searchQuery, (newQuery) => {
        selectedIndex.value = -1;
        clearTimeout(debounceTimeout);

        if (!newQuery.trim()) {
            patients.value = [];
            showDropdown.value = false;
            return;
        }

        loading.value = true;
        showDropdown.value = true; // Dropdown aparece já com o loading (UX otimista)

        // Debounce previne buscas excessivas enquanto o usuário digita
        debounceTimeout = setTimeout(() => {
            patients.value = filteredPatients.value;
            loading.value = false;
        }, 300);
    });

    // Reposiciona o dropdown sempre que o input muda de lugar na tela (scroll/resize)
    const updateDropdownPosition = () => {
        nextTick(() => {
            if (inputWrapper.value) {
                const rect = inputWrapper.value.getBoundingClientRect();
                dropdownPosition.value = {
                    top: rect.bottom + window.scrollY,
                    left: rect.left + window.scrollX,
                    width: rect.width
                };
            }
        });
    };

    /**
     * Handler central para navegação por teclado no dropdown:
     * - ArrowDown/ArrowUp para navegação entre itens
     * - Enter para selecionar
     * - Escape/Tab para fechar dropdown
     */
    const handleKeydown = (e, selectCallback) => {
        if (!showDropdown.value || patients.value.length === 0) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                selectedIndex.value = (selectedIndex.value + 1) % patients.value.length;
                break;
            case 'ArrowUp':
                e.preventDefault();
                selectedIndex.value = selectedIndex.value <= 0
                    ? patients.value.length - 1
                    : selectedIndex.value - 1;
                break;
            case 'Enter':
                e.preventDefault();
                if (selectedIndex.value >= 0) {
                    selectCallback(patients.value[selectedIndex.value]);
                }
                break;
            case 'Escape':
            case 'Tab':
                showDropdown.value = false;
                break;
        }
    };

    // Delay proposital para não fechar o dropdown antes de capturar um clique em item
    const closeDropdown = () => {
        setTimeout(() => {
            showDropdown.value = false;
        }, 150);
    };

    // Sempre que muda a seleção por teclado, faz scroll até o item visível
    const scrollToSelected = () => {
        nextTick(() => {
            const selectedElement = document.querySelector('.patient-item.selected');
            if (selectedElement) {
                selectedElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
        });
    };

    watch(selectedIndex, scrollToSelected);

    // Sincroniza dropdown com mudanças de layout da página
    onMounted(() => {
        window.addEventListener('resize', updateDropdownPosition);
        window.addEventListener('scroll', updateDropdownPosition, true);
    });

    onBeforeUnmount(() => {
        window.removeEventListener('resize', updateDropdownPosition);
        window.removeEventListener('scroll', updateDropdownPosition, true);
        clearTimeout(debounceTimeout);
    });

    return {
        searchQuery,
        patients,
        loading,
        selectedIndex,
        showDropdown,
        dropdownPosition,
        handleKeydown,
        updateDropdownPosition,
        closeDropdown
    };
}
