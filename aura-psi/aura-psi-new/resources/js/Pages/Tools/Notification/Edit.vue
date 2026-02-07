<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import { useForm, usePage, router } from "@inertiajs/vue3";
import { computed, ref, nextTick, watch } from "vue";
import IphoneMockup from "@/Pages/Components/IphoneMockup.vue";
import RedirectBackButton from "@/Pages/Components/RedirectBackButton.vue";
import Button from "@/Components/Button.vue";
import { update } from "@/Composables/inertiaCrud";
import { toast } from "vue3-toastify";
import { Mentionable } from "vue-mention";
import "floating-vue/dist/style.css";
import {
  ClipboardCheckIcon,
  CurrencyDollarIcon,
  CubeIcon,
} from "@heroicons/vue/outline";

const props = defineProps({
  notification: {
    type: Object,
    default: {},
  },
});

const page = usePage();
const user = computed(() => page.props.auth.user);
const form = useForm({ message: props.notification.message });
const loading = ref(false);
const sendPreview = ref(false);

// Lista de variáveis disponíveis para inserção - IMPORTANTE: mover para cima
const variables = [
  {
    label: "Seu Nome",
    value: "*{name}*",
    available: [
      "Confirmação de Sessão",
      "Cobrança da Sessão",
      "Cobrança do Pacote",
    ],
  },
  {
    label: "Nome do Paciente",
    value: "*{patient}*",
    available: [
      "Confirmação de Sessão",
      "Cobrança da Sessão",
      "Cobrança do Pacote",
    ],
  },
  {
    label: "Data da Sessão",
    value: "*{date}*",
    available: ["Confirmação de Sessão", "Cobrança da Sessão"],
  },
  {
    label: "Horário da sessão",
    value: "*{start_time}*",
    available: [
      "Confirmação de Sessão",
      "Cobrança da Sessão",
      "Cobrança do Pacote",
    ],
  },
  {
    label: "Valor da Sessão",
    value: "*{appointment_value}*",
    available: ["Cobrança da Sessão"],
  },
  {
    label: "Datas das Sessões",
    value: "{dates}",
    available: ["Cobrança do Pacote"],
  },
  {
    label: "Valor do Pacote",
    value: "{package_value}",
    available: ["Cobrança do Pacote"],
  },
  {
    label: "Link do Google Meet",
    value: "{meet_conference_link}",
    available: ["Confirmação de Sessão"],
  },
];

// Propriedade computada que filtra os itens de acordo com a descrição da notificação
const mentionItems = computed(() => {
  return variables.filter((item) =>
    item.available.includes(props.notification.description)
  );
});

// Função que retorna os intervalos (ranges) dos placeholders do tipo *{variavel}*
const getVariablesRanges = (text) => {
  // Regex ajustada para capturar variáveis completas ou parcialmente fechadas
  const regex = /\*?\{\w+\}?\*?/g;
  const ranges = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    ranges.push({
      start: match.index,
      end: match.index + match[0].length,
      value: match[0],
    });
  }
  return ranges;
};

// Manipulador para impedir que o usuário digite "{" ou "}"
const handleKeyDown = (event) => {
  if (event.key === "{" || event.key === "}") {
    event.preventDefault();
  }
};

// Função para obter os intervalos dos rótulos
const getLabelRanges = (text) => {
  const regex = /\[\w+(\s\w+)*\]/g;
  const ranges = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    ranges.push({
      start: match.index,
      end: match.index + match[0].length,
      value: match[0],
    });
  }
  return ranges;
};

// Manipulador para interceptar inputs antes de serem aplicados
const handleBeforeInput = (event) => {
  const textarea = event.target;
  const value = textarea.value;
  const selectionStart = textarea.selectionStart;
  const inputType = event.inputType;
  const inputData = event.data;

  // Impede a inserção manual de [ ou ]
  if (inputData === "[" || inputData === "]") {
    event.preventDefault();
    return;
  }

  // Lógica para deleções
  if (inputType.startsWith("delete")) {
    const labelRanges = getLabelRanges(value);
    const label = labelRanges.find(
      (v) => selectionStart > v.start && selectionStart <= v.end
    );
    if (label) {
      event.preventDefault();
      displayText.value = value.slice(0, label.start) + value.slice(label.end);
      nextTick(() => {
        textarea.selectionStart = textarea.selectionEnd = label.start;
      });
    }
  }
};

// Função para mapear variáveis para seus rótulos no editor
const getVariableLabel = (variableCode) => {
  const variable = mentionItems.value.find(item => item.value === variableCode);
  return variable ? variable.label : variableCode;
};

// Função para substituir códigos de variáveis por rótulos no editor
const replaceVariablesWithLabels = (text) => {
  if (!text) return "";
  let result = text;
  
  // Substituir variáveis com asteriscos
  mentionItems.value.forEach(item => {
    if (item.value.includes("*")) {
      const regex = new RegExp(item.value.replace(/[{}\*]/g, '\\$&'), 'g');
      result = result.replace(regex, `[${item.label}]`);
    } else {
      const regex = new RegExp(item.value.replace(/[{}]/g, '\\$&'), 'g');
      result = result.replace(regex, `[${item.label}]`);
    }
  });
  
  return result;
};

// Função para converter rótulos de volta para códigos de variáveis antes de salvar
const replaceLabelsWithVariables = (text) => {
  if (!text) return "";
  let result = text;
  
  mentionItems.value.forEach(item => {
    const regex = new RegExp(`\\[${item.label}\\]`, 'g');
    result = result.replace(regex, item.value);
  });
  
  return result;
};

// Função modificada para exibir os rótulos
const replacePlaceholders = (message) => {
  const sampleData = {
    patient: "Maria",
    name: user.value.name,
    date: "15/02/2035",
    start_time: "14:30",
    appointment_value: "150.00",
    package_value: "350,00",
    dates: "01/03, 08/03, 15/03",
    meet_conference_link: "https://meet.google.com/abc123",
  };

  // Primeiro converte os rótulos de volta para os códigos de variáveis
  const messageWithVariables = replaceLabelsWithVariables(message);

  return (
    messageWithVariables
      ?.replace(
        /\*\{(\w+)\}\*/g,
        (_, key) => `*${sampleData[key] || `{${key}}`}*`
      )
      ?.replace(/\{(\w+)\}/g, (_, key) => sampleData[key] || `{${key}}`)
      ?.replace(/\*(.*?)\*/g, "<strong>$1</strong>") // Negrito
      ?.replace(/_(.*?)_/g, "<em>$1</em>") || "" // Itálico
  );
};

// Modifique a variável form para usar a versão com rótulos
const displayText = ref(replaceVariablesWithLabels(props.notification.message));

// Formatar a mensagem para o preview
const formattedMessage = computed(() => replacePlaceholders(displayText.value));

function preview(notification) {
  // Atualiza o form.message com o valor real antes de enviar
  form.message = replaceLabelsWithVariables(displayText.value);
  
  router.visit(route("notifications.preview", notification), {
    method: "post",
    onStart: () => (sendPreview.value = true),
    onSuccess: () => {
      toast("Preview enviado para seu WhatsApp", {
        autoClose: 3000,
        position: toast.POSITION.TOP_RIGHT,
        type: toast.TYPE.SUCCESS,
      });
      sendPreview.value = false;
    },
    onError: () => {
      toast("Erro ao enviar preview", {
        theme: toast.THEME.COLORED,
        autoClose: 4000,
        position: toast.POSITION.TOP_RIGHT,
        type: toast.TYPE.ERROR,
      });
      sendPreview.value = false;
    },
    onFinish: () => (sendPreview.value = false),
  });
}

// Definindo as teclas gatilho (neste caso, usamos "@" para mencionar uma variável)
const mentionKeys = ["@"];

// Modificação para o onMentionSelect
const onMentionSelect = (item) => {
  // Em vez de inserir o valor original, insere o rótulo entre colchetes
  const labelText = `[${item.label}]`;
  
  // Se o textarea estiver focado, insere no ponto de foco
  const textarea = document.getElementById('message');
  if (textarea === document.activeElement) {
    const curPos = textarea.selectionStart;
    const textBefore = displayText.value.substring(0, curPos);
    const textAfter = displayText.value.substring(curPos);
    
    // Se estamos no modo de menção (@), precisamos remover o @ antes de inserir o rótulo
    const mentionMatch = textBefore.match(/@[^@]*$/);
    if (mentionMatch) {
      const mentionText = mentionMatch[0];
      const textBeforeWithoutMention = textBefore.substring(0, textBefore.length - mentionText.length);
      displayText.value = textBeforeWithoutMention + labelText + textAfter;
      
      // Posiciona o cursor após a variável inserida
      nextTick(() => {
        textarea.selectionStart = textarea.selectionEnd = textBeforeWithoutMention.length + labelText.length;
        textarea.focus();
      });
    } else {
      // Caso não esteja em modo menção, insere normalmente
      displayText.value = textBefore + labelText + textAfter;
      
      // Posiciona o cursor após a variável inserida
      nextTick(() => {
        textarea.selectionStart = textarea.selectionEnd = curPos + labelText.length;
        textarea.focus();
      });
    }
  } else {
    // Se o textarea não estiver focado, apenas adiciona ao final
    displayText.value += labelText;
  }
};

// Atualizar o form.message antes de enviar
const prepareAndUpdate = () => {
  loading.value = true;
  form.message = replaceLabelsWithVariables(displayText.value);
  update(
    route('notifications.update', props.notification),
    form,
    'Mensagem do lembrete'
  );
  loading.value = false;
};

// Atualizar o preview também
const prepareAndPreview = (notification) => {
  form.message = replaceLabelsWithVariables(displayText.value);
  preview(notification);
};

const items = computed(() => {
  return mentionItems.value.map(item => ({
    ...item,
    // Substituímos o valor original pelo rótulo entre colchetes
    value: `[${item.label}]`
  }));
});

// Função corrigida para aplicar/remover negrito
const applyBold = () => {
  const textarea = document.getElementById('message');
  if (textarea) {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    
    // Caso não haja texto selecionado
    if (start === end) {
      // Insere ** e posiciona o cursor entre eles
      const newText = displayText.value.substring(0, start) + '**' + displayText.value.substring(end);
      displayText.value = newText;
      
      nextTick(() => {
        textarea.focus();
        textarea.selectionStart = textarea.selectionEnd = start + 1;
      });
      return;
    }
    
    // Obtém o texto selecionado
    const selectedText = displayText.value.substring(start, end);
    
    // Verifica se o texto já está formatado em negrito - padrão *texto*
    if (
      (start > 0 && displayText.value[start-1] === '*' && 
       end < displayText.value.length && displayText.value[end] === '*')
    ) {
      // Remove a formatação de negrito
      const textWithoutFormatting = displayText.value.substring(0, start-1) + selectedText + displayText.value.substring(end+1);
      displayText.value = textWithoutFormatting;
      
      // Mantém a seleção, ajustando para a nova posição sem os marcadores
      nextTick(() => {
        textarea.focus();
        textarea.selectionStart = start-1;
        textarea.selectionEnd = end-1;
      });
    } 
    // Verifica se o texto já contém marcadores de negrito internamente
    else if (selectedText.startsWith('*') && selectedText.endsWith('*')) {
      // Remove os marcadores do próprio texto selecionado
      const cleanText = selectedText.substring(1, selectedText.length-1);
      const newText = displayText.value.substring(0, start) + cleanText + displayText.value.substring(end);
      displayText.value = newText;
      
      // Ajusta a seleção para o texto sem marcadores
      nextTick(() => {
        textarea.focus();
        textarea.selectionStart = start;
        textarea.selectionEnd = start + cleanText.length;
      });
    }
    // Caso não tenha formatação, aplica negrito
    else {
      const newText = displayText.value.substring(0, start) + '*' + selectedText + '*' + displayText.value.substring(end);
      displayText.value = newText;
      
      // Mantém a seleção incluindo os marcadores
      nextTick(() => {
        textarea.focus();
        textarea.selectionStart = start;
        textarea.selectionEnd = end + 2; // +2 pelos dois asteriscos
      });
    }
  }
};

// Função corrigida para aplicar/remover itálico
const applyItalic = () => {
  const textarea = document.getElementById('message');
  if (textarea) {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    
    // Caso não haja texto selecionado
    if (start === end) {
      // Insere __ e posiciona o cursor entre eles
      const newText = displayText.value.substring(0, start) + '__' + displayText.value.substring(end);
      displayText.value = newText;
      
      nextTick(() => {
        textarea.focus();
        textarea.selectionStart = textarea.selectionEnd = start + 1;
      });
      return;
    }
    
    // Obtém o texto selecionado
    const selectedText = displayText.value.substring(start, end);
    
    // Verifica se o texto já está formatado em itálico - padrão _texto_
    if (
      (start > 0 && displayText.value[start-1] === '_' && 
       end < displayText.value.length && displayText.value[end] === '_')
    ) {
      // Remove a formatação de itálico
      const textWithoutFormatting = displayText.value.substring(0, start-1) + selectedText + displayText.value.substring(end+1);
      displayText.value = textWithoutFormatting;
      
      // Mantém a seleção, ajustando para a nova posição sem os marcadores
      nextTick(() => {
        textarea.focus();
        textarea.selectionStart = start-1;
        textarea.selectionEnd = end-1;
      });
    } 
    // Verifica se o texto já contém marcadores de itálico internamente
    else if (selectedText.startsWith('_') && selectedText.endsWith('_')) {
      // Remove os marcadores do próprio texto selecionado
      const cleanText = selectedText.substring(1, selectedText.length-1);
      const newText = displayText.value.substring(0, start) + cleanText + displayText.value.substring(end);
      displayText.value = newText;
      
      // Ajusta a seleção para o texto sem marcadores
      nextTick(() => {
        textarea.focus();
        textarea.selectionStart = start;
        textarea.selectionEnd = start + cleanText.length;
      });
    }
    // Caso não tenha formatação, aplica itálico
    else {
      const newText = displayText.value.substring(0, start) + '_' + selectedText + '_' + displayText.value.substring(end);
      displayText.value = newText;
      
      // Mantém a seleção incluindo os marcadores
      nextTick(() => {
        textarea.focus();
        textarea.selectionStart = start;
        textarea.selectionEnd = end + 2; // +2 pelos dois underscores
      });
    }
  }
};

// Estados adicionais para melhorar a UX
const isMenuOpen = ref(false);
const charCount = computed(() => displayText.value.length);
const maxChars = 1000; // Ajuste conforme necessário
const charPercentage = computed(() => Math.min((charCount.value / maxChars) * 100, 100));
const charCountClass = computed(() => {
  if (charCount.value > maxChars * 0.9) return "text-red-500";
  if (charCount.value > maxChars * 0.7) return "text-yellow-500";
  return "text-gray-400";
});

// Ajustar altura do textarea automaticamente
const adjustTextareaHeight = () => {
  const textarea = document.getElementById('message');
  if (textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }
};

// Observar mudanças no texto para ajustar altura
watch(displayText, () => {
  nextTick(adjustTextareaHeight);
}, { immediate: true });

// Função para detectar dispositivo móvel
const isMobile = computed(() => {
  if (typeof window !== 'undefined') {
    return window.innerWidth < 768;
  }
  return false;
});

// Exibir o preview em dispositivos móveis
const showPreviewMobile = ref(false);
</script>

<template>
    <AuthenticatedLayout title="Avisos">
        <div class="max-w-5xl mx-auto">
            <!-- Header com informações contextuais -->
            <div class="flex items-center justify-between py-4">
                <RedirectBackButton type="left" :outline="false" :route="route('notifications.index')"/>
                <div class="text-xs text-gray-500 dark:text-gray-400">
                    Editando: {{ notification.description }}
                </div>
            </div>
            
            <!-- Título da página com ícone -->
            <div class="text-center flex justify-center flex-col items-center mb-6">
                <div class="inline-flex items-center justify-center gap-3 mb-2">
                    <ClipboardCheckIcon
                        v-show="notification.description === 'Confirmação de Sessão'"
                        class="w-8 h-8 text-primary-600 dark:text-primary-400"
                    />
                    <CurrencyDollarIcon
                        v-show="notification.description === 'Cobrança da Sessão'"
                        class="w-8 h-8 text-primary-600 dark:text-primary-400"
                    />
                    <CubeIcon
                        v-show="notification.description === 'Cobrança do Pacote'"
                        class="w-8 h-8 text-primary-600 dark:text-primary-400"
                    />
                    <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
                        {{ notification.description }}
                    </h1>
                </div>
                <p class="text-sm text-gray-600 dark:text-gray-400 max-w-lg">
                    Personalize sua mensagem para cada situação. Use variáveis para tornar suas mensagens mais pessoais.
                </p>
            </div>

            <!-- Card de instruções com toggle -->
            <div class="space-y-4 mb-6">
                <fieldset class="space-y-1 bg-white dark:bg-dark-eval-1 p-3 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
                    <div class="flex items-center justify-between">
                        <legend class="font-semibold text-sm text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 p-1 px-3 rounded-lg">
                        Como usar?
                    </legend>
                        <button 
                            @click="isMenuOpen = !isMenuOpen" 
                            class="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition"
                        >
                            {{ isMenuOpen ? 'Ocultar' : 'Mostrar' }} detalhes
                        </button>
                    </div>
                    <div 
                        v-show="isMenuOpen" 
                        class="px-2 space-y-2 text-sm text-gray-600 dark:text-gray-300 transition-all duration-300"
                    >
                        <p class="flex items-center gap-2">
                            <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300 text-xs">1</span>
                            Para personalizar sua mensagem, basta alterar o conteúdo no campo de texto abaixo.
                        </p>
                        <p class="flex items-center gap-2">
                            <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300 text-xs">2</span>
                            Para inserir uma variável rapidamente, digite '@' e selecione uma opção.
                        </p>
                        <p class="flex items-center gap-2">
                            <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300 text-xs">3</span>
                            Use os botões de formatação ou selecione um texto e clique em B para negrito e I para itálico.
                        </p>
                        <p class="flex items-center gap-2">
                            <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300 text-xs">4</span>
                            Visualize o resultado no celular ao lado ou clique em <b>Visualizar</b> para testar no WhatsApp.
                        </p>
                    </div>
                </fieldset>
            </div>

            <!-- Layout responsivo para editor e preview -->
            <div class="relative flex flex-col-reverse sm:flex-row gap-6">
                <!-- Editor com barra de ferramentas melhorada -->
                    <div class="flex-1 relative">
                    <div class="w-full bg-white dark:bg-dark-eval-1 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                        <!-- Cabeçalho do editor -->
                        <div class="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 p-3">
                            <h3 class="text-sm font-medium text-gray-700 dark:text-gray-300">Editor de mensagem</h3>
                            
                            <!-- Contador de caracteres -->
                            <div :class="['text-xs transition-colors', charCountClass]">
                                {{ charCount }}/{{ maxChars }} caracteres
                            </div>
                        </div>
                        
                        <div class="p-4 space-y-4">
                            <!-- Barra de ferramentas de formatação aprimorada -->
                            <div class="flex gap-2 items-center">
                                <div class="flex items-center border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                                    <button 
                                        @click="applyBold" 
                                        type="button" 
                                        class="p-2 text-sm text-gray-700 bg-white hover:bg-gray-50 border-r border-gray-200 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700 transition-colors"
                                        title="Negrito (selecione texto)"
                                    >
                                        <span class="font-bold">B</span>
                                    </button>
                                    <button 
                                        @click="applyItalic" 
                                        type="button" 
                                        class="p-2 text-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
                                        title="Itálico (selecione texto)"
                                    >
                                        <span class="italic">I</span>
                                    </button>
                                </div>
                                
                                <!-- Variáveis disponíveis em dropdown menu -->
                                <div class="relative ml-1">
                                    <div class="text-xs text-gray-500 dark:text-gray-400">
                                        Use '@' para inserir variáveis
                                    </div>
                                </div>
                                
                                <!-- Botão para visualizar em dispositivo móvel -->
                                <button 
                                    v-if="isMobile"
                                    @click="showPreviewMobile = !showPreviewMobile" 
                                    class="ml-auto text-xs flex items-center gap-1 text-blue-600 dark:text-blue-400"
                                >
                                    <span>{{ showPreviewMobile ? 'Ocultar' : 'Ver' }} preview</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                </button>
                            </div>
                            
                            <!-- Campo de texto aprimorado -->
                            <Mentionable 
                                :keys="mentionKeys" 
                                :items="items" 
                                :omit-key="true" 
                                offset="6" 
                                @select="onMentionSelect"
                                insert-space
                                class="relative"
                            >
                                <textarea
                                    v-model="displayText"
                                    id="message"
                                    rows="12"
                                    @keydown="handleKeyDown"
                                    @beforeinput="handleBeforeInput"
                                    class="block w-full text-sm text-gray-900 bg-white border-0 focus:ring-0 dark:bg-dark-eval-1 dark:text-white resize-none"
                                    placeholder="Digite sua mensagem e use '@' para inserir uma variável..."
                                    style="min-height: 200px;"
                                ></textarea>

                                <template #no-result>
                                    <div class="text-sm text-gray-500 p-2 bg-white dark:bg-gray-800 shadow-lg rounded-md">
                                        Nenhuma variável disponível
                                    </div>
                                </template>

                                <template #item-@="{ item }">
                                    <div class="p-2 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2">
                                        <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 text-xs">V</span>
                                        {{ item.label }}
                                    </div>
                                </template>
                            </Mentionable>
                            
                            <!-- Barra de progresso para contador de caracteres -->
                            <div class="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden dark:bg-gray-700">
                                <div 
                                    class="h-full transition-all duration-300" 
                                    :class="{
                                        'bg-green-500': charPercentage < 70,
                                        'bg-yellow-500': charPercentage >= 70 && charPercentage < 90,
                                        'bg-red-500': charPercentage >= 90
                                    }"
                                    :style="{ width: `${charPercentage}%` }"
                                ></div>
                            </div>
                        </div>
                        </div>

                    <!-- Alerta informativo -->
                    <div class="mt-4">
                        <div class="flex items-center p-4 text-sm text-blue-800 rounded-lg bg-blue-50 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800" role="alert">
                                <svg
                                    class="shrink-0 inline w-4 h-4 me-3"
                                    aria-hidden="true"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path
                                        d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5ZM9.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM12 15H8a1 1 0 0 1 0-2h1v-3H8a1 1 0 0 1 0-2h2a1 1 0 0 1 1 1v4h1a1 1 0 0 1 0 2Z"
                                    />
                                </svg>
                                <div>
                                    Ao clicar em "Ver prévia", enviaremos uma mensagem com dados
                                <span class="font-semibold">FICTÍCIOS</span> ao seu WhatsApp para simulação.
                            </div>
                        </div>
                    </div>
                    
                    <!-- Botões de ação com efeitos visuais melhorados -->
                    <div class="mt-4 grid grid-cols-2 sm:flex gap-3 sm:justify-end">
                            <Button
                                :disabled="sendPreview"
                            @click="prepareAndPreview(props.notification)"
                                variant="info"
                            class="relative overflow-hidden group"
                            >
                            <div v-if="sendPreview" class="flex items-center justify-center gap-2">
                                <div class="w-4 h-4 border-t-2 border-b-2 border-primary-500 rounded-full animate-spin"></div>
                                <p>Enviando...</p>
                            </div>
                            <div v-else class="flex items-center justify-center gap-1.5">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                <p>Ver prévia</p>
                            </div>
                            </Button>
                            <Button
                            @click="prepareAndUpdate()"
                                variant="primary"
                            class="relative overflow-hidden group"
                            >
                            <div v-if="loading" class="flex items-center justify-center gap-2">
                                <div class="w-4 h-4 border-t-2 border-b-2 border-white rounded-full animate-spin"></div>
                                <p>Salvando...</p>
                            </div>
                            <div v-else class="flex items-center justify-center gap-1.5">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                                </svg>
                                <p>Salvar alterações</p>
                            </div>
                            </Button>
                        </div>
                </div>

                <!-- Preview em dispositivo móvel -->
                <div class="relative">
                    <!-- Preview móvel com overlay condicional -->
                    <div 
                        v-if="isMobile && !showPreviewMobile" 
                        class="absolute inset-0 bg-white/80 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-xl"
                    >
                        <button 
                            @click="showPreviewMobile = true"
                            class="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg flex items-center gap-2 dark:bg-blue-900 dark:text-blue-200"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            Visualizar mensagem
                        </button>
                    </div>

                    <IphoneMockup
                    :form="form"
                        :message="formattedMessage"
                        :notification="notification"
                        time="13:45"
                        class="mx-auto max-w-[300px]"
                    />
                    
                    <!-- Rótulo para o preview -->
                    <div class="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">
                        Preview da mensagem no WhatsApp
                    </div>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>

<style scoped>
textarea {
  user-select: text;
  -webkit-user-select: text;
  transition: border-color 0.2s, background-color 0.2s;
}

.dark textarea {
  color-scheme: dark;
}

/* Animação para efeito de onda nos botões */
Button {
  overflow: hidden;
}

Button::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 5px;
  height: 5px;
  background: rgba(255, 255, 255, 0.4);
  opacity: 0;
  border-radius: 100%;
  transform: scale(1, 1) translate(-50%, -50%);
  transform-origin: 50% 50%;
}

Button:focus:not(:active)::after {
  animation: ripple 1s ease-out;
}

@keyframes ripple {
  0% {
    transform: scale(0, 0);
    opacity: 0.5;
  }
  20% {
    transform: scale(25, 25);
    opacity: 0.3;
  }
  100% {
    opacity: 0;
    transform: scale(40, 40);
  }
}
</style>
