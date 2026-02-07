<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import { ref } from 'vue';
import { useForm, Link, usePage, router } from '@inertiajs/vue3';
import { toast } from 'vue3-toastify';
import Modal from '@/Components/Modal.vue';
import InputError from '@/Components/FormComponentes/InputError.vue';
import { PencilIcon } from "@heroicons/vue/solid";

const props = defineProps({
  feedback: Object
});

const showHowToUseModal = ref(false);
const howToUseForm = useForm({
  how_to_use: props.feedback.how_to_use || ''
});

const approveFeedback = () => {
  router.patch(route('admin.feedbacks.approve', props.feedback.id), {}, {
    onSuccess: () => {
      toast.success('Feedback aprovado com sucesso!');
    }
  });
};

const rejectFeedback = () => {
  router.patch(route('admin.feedbacks.reject', props.feedback.id), {}, {
    onSuccess: () => {
      toast.success('Feedback rejeitado com sucesso!');
    }
  });
};

const deleteFeedback = () => {  
  if (confirm('Tem certeza que deseja excluir este feedback? Esta ação não pode ser desfeita.')) {
    router.delete(route('admin.feedbacks.destroy', props.feedback.id), {
      onSuccess: () => {
        toast.success('Feedback excluído com sucesso!');
        router.visit(route('admin.feedbacks.index'));
      }
    });
  }
};

const markAsWinner = () => {
  router.patch(route('admin.feedbacks.mark-winner', props.feedback.id), {}, {
    onSuccess: () => {
      toast.success('Feedback marcado como vencedor com sucesso!');
    }
  });
};

const unmarkAsWinner = () => {
  router.patch(route('admin.feedbacks.unmark-winner', props.feedback.id), {}, {
    onSuccess: () => {
      toast.success('Feedback desmarcado como vencedor com sucesso!');
    }
  });
};

const openHowToUseModal = () => {
  howToUseForm.how_to_use = props.feedback.how_to_use || '';
  showHowToUseModal.value = true;
};

const closeHowToUseModal = () => {
  showHowToUseModal.value = false;
  howToUseForm.reset();
};

const updateHowToUse = () => {
  howToUseForm.patch(route('admin.feedbacks.how-to-use', props.feedback.id), {
    onSuccess: () => {
      toast.success('Texto de como usar atualizado com sucesso!');
      closeHowToUseModal();
    }
  });
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR');
};
</script>

<template>
  <AuthenticatedLayout title="Detalhes do Feedback">
    <template #header>
      <div class="max-w-7xl mx-auto flex flex-row items-center justify-between">
        <h2 class="text-xl font-semibold leading-tight">Detalhes do Feedback</h2>
        <div class="flex space-x-2">
          <Link :href="route('admin.feedbacks.index')" class="bg-gray-200 hover:bg-gray-300 dark:bg-dark-eval-2 dark:hover:bg-dark-eval-3 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-md text-sm font-medium">
            Voltar para Lista
          </Link>
        </div>
      </div>
    </template>

    <div class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <div class="bg-white dark:bg-dark-eval-1 shadow-xl sm:rounded-lg overflow-hidden">
        <div class="p-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Lado esquerdo - Informações Principais -->
            <div class="space-y-6">
              <div>
                <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100">Informações Básicas</h3>
                <div class="mt-3 border-t border-gray-200 dark:border-gray-700 pt-3">
                  <dl class="divide-y divide-gray-200 dark:divide-gray-700">
                    <div class="py-3 grid grid-cols-3 gap-4">
                      <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Tipo de Mensagem</dt>
                      <dd class="text-sm text-gray-900 dark:text-gray-100 col-span-2">{{ feedback.type_message }}</dd>
                    </div>
                    
                    <div v-if="feedback.type" class="py-3 grid grid-cols-3 gap-4">
                      <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Tipo</dt>
                      <dd class="text-sm text-gray-900 dark:text-gray-100 col-span-2">{{ feedback.type }}</dd>
                    </div>
                    
                    <div v-if="feedback.title" class="py-3 grid grid-cols-3 gap-4">
                      <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Título</dt>
                      <dd class="text-sm text-gray-900 dark:text-gray-100 col-span-2">{{ feedback.title }}</dd>
                    </div>
                    
                    <div class="py-3 grid grid-cols-3 gap-4">
                      <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Categoria</dt>
                      <dd class="text-sm text-gray-900 dark:text-gray-100 col-span-2">{{ feedback.category }}</dd>
                    </div>
                    
                    <div class="py-3 grid grid-cols-3 gap-4">
                      <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Autor</dt>
                      <dd class="text-sm text-gray-900 dark:text-gray-100 col-span-2">{{ feedback.author }}</dd>
                    </div>
                    
                    <div class="py-3 grid grid-cols-3 gap-4">
                      <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Data</dt>
                      <dd class="text-sm text-gray-900 dark:text-gray-100 col-span-2">{{ formatDate(feedback.date) }}</dd>
                    </div>
                    
                    <div class="py-3 grid grid-cols-3 gap-4">
                      <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Votos</dt>
                      <dd class="text-sm text-gray-900 dark:text-gray-100 col-span-2">{{ feedback.votes }}</dd>
                    </div>
                    
                    <div class="py-3 grid grid-cols-3 gap-4">
                      <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Status</dt>
                      <dd class="text-sm col-span-2">
                        <span 
                          class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full" 
                          :class="feedback.is_approved ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'">
                          {{ feedback.is_approved ? 'Aprovado' : 'Pendente' }}
                        </span>
                      </dd>
                    </div>
                    
                    <div class="py-3 grid grid-cols-3 gap-4">
                      <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Vencedor</dt>
                      <dd class="text-sm col-span-2">
                        <span 
                          class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full items-center" 
                          :class="feedback.winner ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'">
                          <span v-if="feedback.winner" class="mr-1">🏆</span>
                          {{ feedback.winner ? 'Sim' : 'Não' }}
                        </span>
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
            
            <!-- Lado direito - Descrição e Ações -->
            <div class="space-y-6">
              <div>
                <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100">Descrição</h3>
                <div class="mt-3 border-t border-gray-200 dark:border-gray-700 pt-3">
                  <div class="prose dark:prose-invert max-w-none text-sm text-gray-900 dark:text-gray-100">
                    <p class="whitespace-pre-line">{{ feedback.description }}</p>
                  </div>
                </div>
              </div>
              
              <div v-if="feedback.winner && feedback.how_to_use">
                <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100">Como Usar</h3>
                <div class="mt-3 border-t border-gray-200 dark:border-gray-700 pt-3">
                  <div class="prose dark:prose-invert max-w-none text-sm text-gray-900 dark:text-gray-100">
                    <p class="whitespace-pre-line">{{ feedback.how_to_use }}</p>
                  </div>
                </div>
              </div>
              
              <div class="pt-6">
                <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100">Ações</h3>
                <div class="mt-3 border-t border-gray-200 dark:border-gray-700 pt-3 flex flex-wrap gap-3">
                  <Button 
                    v-if="!feedback.is_approved" 
                    @click="approveFeedback" 
                    class="bg-green-600 hover:bg-green-700 text-white">
                    Aprovar Feedback
                  </Button>
                  
                  <Button 
                    v-if="feedback.is_approved" 
                    @click="rejectFeedback" 
                    class="bg-yellow-600 hover:bg-yellow-700 text-white">
                    Rejeitar Feedback
                  </Button>
                  
                  <Button 
                    v-if="!feedback.winner" 
                    @click="markAsWinner" 
                    class="bg-yellow-600 hover:bg-yellow-700 text-white flex items-center">
                    <span class="mr-2">🏆</span>
                    Marcar como Vencedor
                  </Button>
                  
                  <Button 
                    v-if="feedback.winner" 
                    @click="unmarkAsWinner" 
                    class="bg-gray-600 hover:bg-gray-700 text-white flex items-center">
                    <span class="mr-2">🏆</span>
                    Desmarcar como Vencedor
                  </Button>
                  
                  <Button 
                    v-if="feedback.winner" 
                    @click="openHowToUseModal" 
                    class="bg-blue-600 hover:bg-blue-700 text-white flex items-center">
                    <PencilIcon class="w-4 h-4 mr-2" />
                    {{ feedback.how_to_use ? 'Editar Como Usar' : 'Adicionar Como Usar' }}
                  </Button>
                  
                  <Button 
                    @click="deleteFeedback" 
                    class="bg-red-600 hover:bg-red-700 text-white">
                    Excluir Feedback
                  </Button>
                </div>
              </div>
              
              <div v-if="feedback.created_at || feedback.updated_at" class="pt-6">
                <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100">Metadados</h3>
                <div class="mt-3 border-t border-gray-200 dark:border-gray-700 pt-3">
                  <dl class="divide-y divide-gray-200 dark:divide-gray-700">
                    <div v-if="feedback.created_at" class="py-3 grid grid-cols-3 gap-4">
                      <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Criado em</dt>
                      <dd class="text-sm text-gray-900 dark:text-gray-100 col-span-2">{{ formatDate(feedback.created_at) }}</dd>
                    </div>
                    
                    <div v-if="feedback.updated_at" class="py-3 grid grid-cols-3 gap-4">
                      <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Atualizado em</dt>
                      <dd class="text-sm text-gray-900 dark:text-gray-100 col-span-2">{{ formatDate(feedback.updated_at) }}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Modal para editar como usar -->
    <Modal :show="showHowToUseModal" @close="closeHowToUseModal" max-width="2xl">
      <div class="p-6">
        <h2 class="text-lg font-medium text-gray-900 dark:text-gray-100">
          {{ feedback.how_to_use ? 'Editar Como Usar' : 'Adicionar Como Usar' }}
        </h2>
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