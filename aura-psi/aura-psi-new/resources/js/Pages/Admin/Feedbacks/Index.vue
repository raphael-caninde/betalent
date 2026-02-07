<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import { ref, computed } from 'vue';
import { useForm, Link, usePage, router } from '@inertiajs/vue3';
import { toast } from 'vue3-toastify';
import InputError from '@/Components/FormComponentes/InputError.vue';
import Modal from '@/Components/Modal.vue';
import { PlusIcon, 
  ChatIcon, 
  ThumbUpIcon, 
  LightBulbIcon, 
  HeartIcon, 
  EyeIcon, 
  UserGroupIcon, 
  FilterIcon, 
  CheckIcon, 
  CheckCircleIcon,
  PencilIcon,
  TrashIcon
 } from "@heroicons/vue/solid";

const props = defineProps({
  feedbacks: Array
});

const showDeleteModal = ref(false);
const showHowToUseModal = ref(false);
const currentFeedback = ref(null);
const howToUseForm = useForm({
  how_to_use: ''
});

const filters = ref({
  type_message: '',
  category: '',
  status: ''
});

// Obter valores únicos para os filtros
const uniqueCategories = computed(() => {
  const categories = props.feedbacks.map(feedback => feedback.category);
  return [...new Set(categories)].sort();
});

const uniqueTypes = computed(() => {
  const types = props.feedbacks.map(feedback => feedback.type_message);
  return [...new Set(types)].sort();
});

// Aplicar filtros
const filteredFeedbacks = computed(() => {
  return props.feedbacks.filter(feedback => {
    // Filtro por tipo de mensagem
    if (filters.value.type_message && feedback.type_message !== filters.value.type_message) {
      return false;
    }
    
    // Filtro por categoria
    if (filters.value.category && feedback.category !== filters.value.category) {
      return false;
    }
    
    // Filtro por status
    if (filters.value.status !== '') {
      const isApproved = filters.value.status === 'approved';
      if (feedback.is_approved !== isApproved) {
        return false;
      }
    }
    
    return true;
  }).sort((a, b) => b.votes - a.votes); // Ordenar por votos em ordem decrescente
});

// Limpar todos os filtros
const clearFilters = () => {
  filters.value = {
    type_message: '',
    category: '',
    status: ''
  };
};

const openDeleteModal = (feedback) => {
  currentFeedback.value = feedback;
  showDeleteModal.value = true;
};

const closeDeleteModal = () => {
  showDeleteModal.value = false;
  currentFeedback.value = null;
};

const approveFeedback = (feedback) => {
  router.patch(route('admin.feedbacks.approve', feedback.id), {}, {
    onSuccess: () => {
      toast.success('Feedback aprovado com sucesso!');
    }
  });
};

const rejectFeedback = (feedback) => {
  router.patch(route('admin.feedbacks.reject', feedback.id), {}, {
    onSuccess: () => {
      toast.success('Feedback rejeitado com sucesso!');
    }
  });
};

const deleteFeedback = () => {
  if (!currentFeedback.value) return;
  
  router.delete(route('admin.feedbacks.destroy', currentFeedback.value.id), {
    onSuccess: () => {
      toast.success('Feedback excluído com sucesso!');
      closeDeleteModal();
    }
  });
};

const markAsWinner = (feedback) => {
  router.patch(route('admin.feedbacks.mark-winner', feedback.id), {}, {
    onSuccess: () => {
      toast.success('Feedback marcado como vencedor com sucesso!');
    }
  });
};

const unmarkAsWinner = (feedback) => {
  router.patch(route('admin.feedbacks.unmark-winner', feedback.id), {}, {
    onSuccess: () => {
      toast.success('Feedback desmarcado como vencedor com sucesso!');
    }
  });
};

const openHowToUseModal = (feedback) => {
  currentFeedback.value = feedback;
  howToUseForm.how_to_use = feedback.how_to_use || '';
  showHowToUseModal.value = true;
};

const closeHowToUseModal = () => {
  showHowToUseModal.value = false;
  currentFeedback.value = null;
  howToUseForm.reset();
};

const updateHowToUse = () => {
  if (!currentFeedback.value) return;
  
  howToUseForm.patch(route('admin.feedbacks.how-to-use', currentFeedback.value.id), {
    onSuccess: () => {
      toast.success('Texto de como usar atualizado com sucesso!');
      closeHowToUseModal();
    }
  });
};

const getStatusBadgeClass = (isApproved) => {
  return isApproved 
    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
};

const getStatusText = (isApproved) => {
  return isApproved ? 'Aprovado' : 'Pendente';
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR');
};

const limitDescription = (text, limit = 100) => {
  if (!text) return '';
  return text.length > limit ? text.substring(0, limit) + '...' : text;
};
</script>

<template>
  <AuthenticatedLayout title="Feedbacks">
    <template #header>
        <div class="max-w-7xl mx-auto gap-4 flex flex-row items-center justify-between">
            <h2 class="text-xl font-semibold leading-tight">Ideias e Feedbacks</h2>
        </div>
    </template>

    <div class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <div class="bg-white dark:bg-dark-eval-1 overflow-hidden shadow-xl sm:rounded-lg">
        <div class="p-6">
          <!-- Seção de Filtros -->
          <div class="mb-6 bg-gray-50 dark:bg-dark-eval-2 rounded-lg p-4">
            <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">Filtros</h3>
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <!-- Filtro por Tipo de Mensagem -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo de Mensagem</label>
                <select v-model="filters.type_message" class="w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-dark-eval-1 text-gray-700 dark:text-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50">
                  <option value="">Todos</option>
                  <option v-for="type in uniqueTypes" :key="type" :value="type">{{ type }}</option>
                </select>
              </div>
              
              <!-- Filtro por Categoria -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Categoria</label>
                <select v-model="filters.category" class="w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-dark-eval-1 text-gray-700 dark:text-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50">
                  <option value="">Todas</option>
                  <option v-for="category in uniqueCategories" :key="category" :value="category">{{ category }}</option>
                </select>
              </div>
              
              <!-- Filtro por Status -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                <select v-model="filters.status" class="w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-dark-eval-1 text-gray-700 dark:text-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50">
                  <option value="">Todos</option>
                  <option value="approved">Aprovados</option>
                  <option value="pending">Pendentes</option>
                </select>
              </div>
              
              <!-- Botão Limpar Filtros -->
              <div class="flex items-end">
                <button @click="clearFilters" class="w-full px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-dark-eval-3 dark:hover:bg-dark-eval-2 text-gray-700 dark:text-gray-200 rounded-md text-sm font-medium">
                  Limpar Filtros
                </button>
              </div>
            </div>
          </div>
          
          <!-- Contador de Resultados -->
          <div class="mb-3 flex justify-between items-center">
            <p class="text-sm text-gray-600 dark:text-gray-400">
              Exibindo {{ filteredFeedbacks.length }} de {{ props.feedbacks.length }} feedbacks
            </p>
          </div>

          <div v-if="!feedbacks || feedbacks.length === 0" class="text-center py-8">
            <p class="text-gray-500 dark:text-gray-400">Nenhum feedback encontrado</p>
          </div>
          
          <div v-else class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead class="bg-gray-50 dark:bg-dark-eval-2">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tipo</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Título/Categoria</th>
                  <!-- <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Descrição</th> -->
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Autor</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Data</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Votos</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Vencedor</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody class="bg-white dark:bg-dark-eval-1 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-for="feedback in filteredFeedbacks" :key="feedback.id">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ feedback.type_message }}</span>
                    <span v-if="feedback.type" class="block text-xs text-gray-500 dark:text-gray-400">{{ feedback.type }}</span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ feedback.title || '-' }}</span>
                    <span class="block text-xs text-gray-500 dark:text-gray-400">{{ feedback.category }}</span>
                  </td>
                  <!-- <td class="px-6 py-4">
                    <span class="text-sm text-gray-900 dark:text-gray-100">{{ limitDescription(feedback.description) }}</span>
                  </td> -->
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="text-sm text-gray-900 dark:text-gray-100">{{ feedback.author }}</span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="text-sm text-gray-900 dark:text-gray-100">{{ formatDate(feedback.date) }}</span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="text-sm font-medium text-gray-900 dark:text-gray-100">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                        {{ feedback.votes }}
                      </span>
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full" :class="getStatusBadgeClass(feedback.is_approved)">
                      {{ getStatusText(feedback.is_approved) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <span v-if="feedback.winner" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
                        🏆 Vencedor
                      </span>
                      <span v-else class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300">
                        -
                      </span>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div class="flex space-x-2">
                      <Link 
                        :href="route('admin.feedbacks.show', feedback.id)" 
                        class="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-600"
                        title="Visualizar">
                        <EyeIcon class="w-5 h-5" />
                      </Link>
                      <button 
                        v-if="!feedback.is_approved" 
                        @click="approveFeedback(feedback)" 
                        class="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-600"
                        title="Aprovar">
                        <CheckIcon class="w-5 h-5" />
                      </button>
                      <button 
                        v-if="feedback.is_approved" 
                        @click="rejectFeedback(feedback)" 
                        class="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-600"
                        title="Rejeitar">
                        <CheckCircleIcon class="w-5 h-5" />
                      </button>
                      <button 
                        v-if="!feedback.winner" 
                        @click="markAsWinner(feedback)" 
                        class="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-600"
                        title="Marcar como Vencedor">
                        <span class="text-lg">🏆</span>
                      </button>
                      <button 
                        v-if="feedback.winner" 
                        @click="unmarkAsWinner(feedback)" 
                        class="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-600"
                        title="Desmarcar como Vencedor">
                        <span class="text-lg">🏆</span>
                      </button>
                      <button 
                        v-if="feedback.winner" 
                        @click="openHowToUseModal(feedback)" 
                        class="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-600"
                        title="Editar Como Usar">
                        <PencilIcon class="w-5 h-5" />
                      </button>
                      <button 
                        @click="openDeleteModal(feedback)" 
                        class="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-600"
                        title="Excluir">
                        <TrashIcon class="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de confirmação de exclusão -->
    <Modal :show="showDeleteModal" @close="closeDeleteModal">
      <div class="p-6">
        <h2 class="text-lg font-medium text-gray-900 dark:text-gray-100">Confirmar exclusão</h2>
        <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Tem certeza que deseja excluir este feedback? Esta ação não pode ser desfeita.
        </p>
        <div class="mt-6 flex justify-end space-x-3">
          <Button @click="closeDeleteModal" type="button" variant="secondary">Cancelar</Button>
          <Button @click="deleteFeedback" type="button" variant="danger">Excluir</Button>
        </div>
      </div>
    </Modal>

    <!-- Modal para editar como usar -->
    <Modal :show="showHowToUseModal" @close="closeHowToUseModal" max-width="2xl">
      <div class="p-6">
        <h2 class="text-lg font-medium text-gray-900 dark:text-gray-100">Editar Como Usar</h2>
        <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Adicione ou edite as instruções de como usar esta ideia vencedora.
        </p>
        
        <form @submit.prevent="updateHowToUse" class="mt-4">
          <div>
            <label for="how_to_use" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Como Usar
            </label>
            <textarea
              id="how_to_use"
              v-model="howToUseForm.how_to_use"
              rows="6"
              class="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-dark-eval-1 text-gray-700 dark:text-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder="Descreva como utilizar esta ideia..."
            ></textarea>
            <InputError :message="howToUseForm.errors.how_to_use" class="mt-2" />
          </div>
          
          <div class="mt-6 flex justify-end space-x-3">
            <Button @click="closeHowToUseModal" type="button" variant="secondary">Cancelar</Button>
            <Button type="submit" :disabled="howToUseForm.processing">
              {{ howToUseForm.processing ? 'Salvando...' : 'Salvar' }}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  </AuthenticatedLayout>
</template>
