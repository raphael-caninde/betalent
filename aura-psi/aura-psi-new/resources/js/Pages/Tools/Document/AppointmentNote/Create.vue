<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import { BackspaceIcon, DocumentAddIcon } from "@heroicons/vue/outline";
import { EditorContent, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline';
import Heading from '@tiptap/extension-heading';
import BulletList from '@tiptap/extension-bullet-list';
import { OrderedList } from '@tiptap/extension-ordered-list';
import Link from '@tiptap/extension-link'
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import Label from '@/Components/FormComponentes/Label.vue';
import { useForm } from '@inertiajs/vue3';
import { formatDate } from '@/Composables/AuraUtils';
import Input from '@/Components/FormComponentes/Input.vue';
import { toast } from "vue3-toastify";
import Paragraph from '@tiptap/extension-paragraph';
import TextEditorSettings from '@/utils/textEditorSettings';
import HardBreak from '@tiptap/extension-hard-break';

const props = defineProps({
    patients: {
        type: Array,
        default: []
    }
})

const form = useForm({
    patient_id: null,
    appointment_id: null,
    title: null,
    note_content: null
})

const patientAppointments = ref([]);

function getPatientAppointments(patientId){
    let patient = props.patients.find(patient => patient.id == patientId)

    if(!patient) {
        return [];
    }

    patientAppointments.value = patient.appointments
}

watch(() => form.patient_id, (patientId) => {
    getPatientAppointments(patientId)
});

const editorInicialContent = ref(`
    <h2>Relato de sessão</h2>
    <p class="${TextEditorSettings.paragraphConfig.class}"><strong>Paciente:</strong> [Inserir nome do paciente]</p>
    <p class="${TextEditorSettings.paragraphConfig.class}"><strong>Data da sessão:</strong> [Inserir data da sessão]</p>

    <p class="${TextEditorSettings.paragraphConfig.class}"></p>

    <h3>Conteúdo do relato</h3>
    <p class="${TextEditorSettings.paragraphConfig.class}">[Inserir o relato/registro/anotação da sessão]</p>

    <p class="${TextEditorSettings.paragraphConfig.class}"></p>

    <h3>Assinatura</h3>
    <p class="${TextEditorSettings.paragraphConfig.class}">[Nome do profissional]</p>
    <p class="${TextEditorSettings.paragraphConfig.class}">[CRP]</p>
`)

const editor = useEditor({
    content: editorInicialContent.value,
    extensions: [
        StarterKit.configure({
            heading: false, // Estou definindo-os separadamente com estilos personalizados
            bulletList: false, // Estou definindo-os separadamente com estilos personalizados
            orderedList: false, // Estou definindo-os separadamente com estilos personalizados
            paragraph: false,
            hardBreak: false,
        }),
        HardBreak.configure(TextEditorSettings.hardBreakConfig),
        Paragraph.configure(TextEditorSettings.paragraphConfig),
        Underline,
        Heading.extend({
            renderHTML({ node }) {
                const level = node.attrs.level;
                const sizes = TextEditorSettings.headingConfig.sizes;
                return [`h${level}`, { class: sizes[level] || 'text-base' }, 0];
            }
        }),
        BulletList.configure(TextEditorSettings.bulletListConfig),
        OrderedList.configure(TextEditorSettings.orderedListConfig),
        Link.configure(TextEditorSettings.linkConfig)
    ],
    editorProps: TextEditorSettings.props,
    options: TextEditorSettings.options
});

function setLink() {
    if (!editor.value) {
        console.error("Editor não inicializado.");
        return;
    }

    const previousUrl = editor.value.getAttributes("link").href || "";
    const url = window.prompt("Digite a URL do link: (ex.: https://link.com)", previousUrl);

    if (url === null) {
        return; // Usuário cancelou
    }

    if (url.trim() === "") {
        // Se o usuário não digitar URL, removemos o link
        editor.value.chain().focus().extendMarkRange("link").unsetLink().run();
        return;
    }

    // Tentando adicionar o link manualmente
    editor.value.chain().focus().extendMarkRange("link").setLink({
        class: 'underline text-indigo-500 cursor-pointer',
        target: '_blank',
        rel: 'noopener noreferrer',
        href: `${url}`,
    }).run();
}

// Adiciona um evento de clique nos links do editor
onMounted(() => {
    const editorElement = editor.value.view.dom;

    // Verifica se o editor está inicializado e se o DOM está disponível
    if (editorElement) {
        editorElement.addEventListener('click', (event) => {
            const target = event.target;

            // Verifica se o clique foi em um link dentro do editor
            if (target && target.tagName.toLowerCase() === 'a' && target.href) {
                event.preventDefault(); // Impede o comportamento padrão (abrir na mesma aba)
                window.open(target.href, '_blank'); // Abre o link em uma nova aba
            }
        });
    }
});

onBeforeUnmount(() => {
    // Destrói o editor ao desmontar o componente para evitar duplicação
    editor.value.destroy()
});

// Função para atualizar o título com base no paciente e sessão selecionados
function updateTitle() {
    // Verifica se tanto o paciente quanto a sessão foram selecionados
    if (form.patient_id && form.appointment_id) {
        // Encontra o paciente selecionado
        const selectedPatient = props.patients.find(patient => patient.id === parseInt(form.patient_id));
        
        // Encontra a sessão selecionada
        const selectedAppointment = patientAppointments.value.find(appointment => appointment.id === parseInt(form.appointment_id));
        
        // Se ambos existirem, compõe o título
        if (selectedPatient && selectedAppointment) {
            form.title = `Sessão do dia ${formatDate(selectedAppointment.date)} - ${selectedPatient.name}`;
        }
    }
}

// Observa mudanças nos selects para atualizar o título
watch(() => form.patient_id, () => {
    updateTitle();
});

watch(() => form.appointment_id, () => {
    updateTitle();
});

function submitNotes(){
    form.note_content = editor.value.getHTML()
    
    form.post(route('documents.store.appointmentNote'), {
        onSuccess: () => {
            toast.success('Anotação salva com sucesso')
        },
        onError: () => {
            toast.error('Erro ao salvar a anotação')
        }
    })
}

const today = () => {
    const date = new Date();
    const isoString = date.toISOString();  // Converte para uma string ISO
    if (typeof isoString === 'string') {
        return isoString.split('T')[0];  // Retorna a parte da data no formato YYYY-MM-DD
    }
    return null;
}

function eraseAllText() {
    editor.value.chain().focus().deleteRange({
        from: 0,
        to: editor.value.state.doc.content.size
    }).run()
}
</script>

<template>
    <AuthenticatedLayout title="Nova anotação">
        <template #header>
            <div class="max-w-3xl mx-auto space-y-4">
                <RedirectBackButton :route="route('documents.index')" />
                <div class="flex flex-row items-center justify-between">
                    <h2 class="text-xl leading-tight text-gray-600 dark:text-gray-400">Nova anotação</h2>

                    <Button @click="submitNotes()" class="gap-2">
                        <DocumentAddIcon class="size-5"/>
                        Salvar
                    </Button>
                </div>
            </div>
        </template>

        <div class="max-w-3xl mx-auto space-y-4">
            <!-- Select Patient and Appointment -->
            <div class="w-full bg-white dark:bg-dark-eval-1 rounded-2xl shadow-md p-4 grid grid-cols-2 gap-4">
                <div class="space-y-2">
                    <Label>Paciente</Label>
                    <select v-model="form.patient_id" class="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                        <option v-for="patient in props.patients" :key="patient.id" :value="patient.id">{{ patient.name }}</option>
                    </select>
                </div>

                <div class="space-y-2">
                    <Label>Sessão</Label>
                    <select v-model="form.appointment_id" class="border border-gray-300 text-gray-900 text-sm rounded-lg
                    focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600
                    dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                        <option v-for="appointment in patientAppointments" :key="appointment.id" :value="appointment.id">
                            Sessão do dia {{ formatDate(appointment.date) }}
                        </option>
                    </select>
                </div>

                <div class="col-span-2 space-y-2">
                    <Label>Título da anotação</Label>
                    <Input type="text" v-model="form.title" class="w-full" :placeholder="'Ex.: Sessão do dia ' + formatDate(today()) + ' - Nome do Paciente'" required />
                </div>
            </div>

            <!-- Text Editor -->
            <div class="w-full bg-white dark:bg-dark-eval-1 rounded-2xl shadow-md p-4 space-y-2">
                <div v-if="editor" class="w-full flex items-center gap-1 overflow-x-auto">
                    <!-- Bold Button -->
                    <button class="p-2 px-4 rounded-lg" title="Negrito"
                    @click="editor.chain().focus().toggleBold().run()"
                    :disabled="!editor.can().chain().focus().toggleBold().run()"
                    :class="{
                        'bg-gray-200 border border-gray-300 dark:bg-gray-700 dark:border-gray-600': editor.isActive('bold'),
                        'bg-transparent border border-transparent': !editor.isActive('bold')
                    }">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
                            <path stroke-linejoin="round" d="M6.75 3.744h-.753v8.25h7.125a4.125 4.125 0 0 0 0-8.25H6.75Zm0 0v.38m0 16.122h6.747a4.5 4.5 0 0 0 0-9.001h-7.5v9h.753Zm0 0v-.37m0-15.751h6a3.75 3.75 0 1 1 0 7.5h-6m0-7.5v7.5m0 0v8.25m0-8.25h6.375a4.125 4.125 0 0 1 0 8.25H6.75m.747-15.38h4.875a3.375 3.375 0 0 1 0 6.75H7.497v-6.75Zm0 7.5h5.25a3.75 3.75 0 0 1 0 7.5h-5.25v-7.5Z" />
                        </svg>
                    </button>

                    <!-- Italic Button -->
                    <button class="p-2 px-4 rounded-lg" title="Itálico"
                    @click="editor.chain().focus().toggleItalic().run()"
                    :disabled="!editor.can().chain().focus().toggleItalic().run()"
                    :class="{
                        'bg-gray-200 border border-gray-300 dark:bg-gray-700 dark:border-gray-600': editor.isActive('italic'),
                        'bg-transparent border border-transparent': !editor.isActive('italic')
                    }">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M5.248 20.246H9.05m0 0h3.696m-3.696 0 5.893-16.502m0 0h-3.697m3.697 0h3.803" />
                        </svg>
                    </button>

                    <!-- Underline Button -->
                    <button class="p-2 px-4 rounded-lg" title="Sublinhado"
                    @click="editor.chain().focus().toggleUnderline().run()"
                    :disabled="!editor.can().chain().focus().toggleUnderline().run()"
                    :class="{
                        'bg-gray-200 border border-gray-300 dark:bg-gray-700 dark:border-gray-600': editor.isActive('underline'),
                        'bg-transparent border border-transparent': !editor.isActive('underline')
                    }">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M17.995 3.744v7.5a6 6 0 1 1-12 0v-7.5m-2.25 16.502h16.5" />
                        </svg>
                    </button>

                    <!-- H1 Button -->
                    <button class="p-2 px-4 rounded-lg" title="Título 1"
                    @click="editor.chain().focus().toggleHeading({ level: 1 }).run()"
                    :disabled="!editor.can().chain().focus().toggleHeading({ level: 1 }).run()"
                    :class="{
                        'bg-gray-200 border border-gray-300 dark:bg-gray-700 dark:border-gray-600': editor.isActive('heading', { level: 1 }),
                        'bg-transparent border border-transparent': !editor.isActive('heading', { level: 1 })
                    }">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M2.243 4.493v7.5m0 0v7.502m0-7.501h10.5m0-7.5v7.5m0 0v7.501m4.501-8.627 2.25-1.5v10.126m0 0h-2.25m2.25 0h2.25" />
                        </svg>
                    </button>

                    <!-- H2 Button -->
                    <button class="p-2 px-4 rounded-lg" title="Título 2"
                    @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
                    :disabled="!editor.can().chain().focus().toggleHeading({ level: 2 }).run()"
                    :class="{
                        'bg-gray-200 border border-gray-300 dark:bg-gray-700 dark:border-gray-600': editor.isActive('heading', { level: 2 }),
                        'bg-transparent border border-transparent': !editor.isActive('heading', { level: 2 })
                    }">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 19.5H16.5v-1.609a2.25 2.25 0 0 1 1.244-2.012l2.89-1.445c.651-.326 1.116-.955 1.116-1.683 0-.498-.04-.987-.118-1.463-.135-.825-.835-1.422-1.668-1.489a15.202 15.202 0 0 0-3.464.12M2.243 4.492v7.5m0 0v7.502m0-7.501h10.5m0-7.5v7.5m0 0v7.501" />
                        </svg>
                    </button>

                    <!-- H3 Button -->
                    <button class="p-2 px-4 rounded-lg" title="Título 3"
                    @click="editor.chain().focus().toggleHeading({ level: 3 }).run()"
                    :disabled="!editor.can().chain().focus().toggleHeading({ level: 3 }).run()"
                    :class="{
                        'bg-gray-200 border border-gray-300 dark:bg-gray-700 dark:border-gray-600': editor.isActive('heading', { level: 3 }),
                        'bg-transparent border border-transparent': !editor.isActive('heading', { level: 3 })
                    }">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M20.905 14.626a4.52 4.52 0 0 1 .738 3.603c-.154.695-.794 1.143-1.504 1.208a15.194 15.194 0 0 1-3.639-.104m4.405-4.707a4.52 4.52 0 0 0 .738-3.603c-.154-.696-.794-1.144-1.504-1.209a15.19 15.19 0 0 0-3.639.104m4.405 4.708H18M2.243 4.493v7.5m0 0v7.502m0-7.501h10.5m0-7.5v7.5m0 0v7.501" />
                        </svg>
                    </button>

                    <!-- Set Link -->
                    <button class="p-2 px-4 rounded-lg" title="Inserir link"
                    @click="setLink"
                    :class="{
                        'bg-gray-200 border border-gray-300 dark:bg-gray-700 dark:border-gray-600': editor.isActive('link'),
                        'bg-transparent border border-transparent': !editor.isActive('link')
                    }">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-4">
                            <path fill-rule="evenodd" d="M19.902 4.098a3.75 3.75 0 0 0-5.304 0l-4.5 4.5a3.75 3.75 0 0 0 1.035 6.037.75.75 0 0 1-.646 1.353 5.25 5.25 0 0 1-1.449-8.45l4.5-4.5a5.25 5.25 0 1 1 7.424 7.424l-1.757 1.757a.75.75 0 1 1-1.06-1.06l1.757-1.757a3.75 3.75 0 0 0 0-5.304Zm-7.389 4.267a.75.75 0 0 1 1-.353 5.25 5.25 0 0 1 1.449 8.45l-4.5 4.5a5.25 5.25 0 1 1-7.424-7.424l1.757-1.757a.75.75 0 1 1 1.06 1.06l-1.757 1.757a3.75 3.75 0 1 0 5.304 5.304l4.5-4.5a3.75 3.75 0 0 0-1.035-6.037.75.75 0 0 1-.354-1Z" clip-rule="evenodd" />
                        </svg>
                    </button>

                    <!-- Unset Link -->
                    <button class="p-2 px-4 rounded-lg" title="Remover link"
                    @click="editor.chain().focus().unsetLink().run()"
                    :disabled="!editor.isActive('link')"
                    :class="{
                        'bg-gray-200 border border-gray-300 dark:bg-gray-700 dark:border-gray-600': editor.isActive('link'),
                        'bg-transparent border border-transparent disabled:text-gray-400': !editor.isActive('link')
                    }">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-4">
                            <path fill-rule="evenodd" d="M19.892 4.09a3.75 3.75 0 0 0-5.303 0l-4.5 4.5c-.074.074-.144.15-.21.229l4.965 4.966a3.75 3.75 0 0 0-1.986-4.428.75.75 0 0 1 .646-1.353 5.253 5.253 0 0 1 2.502 6.944l5.515 5.515a.75.75 0 0 1-1.061 1.06l-18-18.001A.75.75 0 0 1 3.521 2.46l5.294 5.295a5.31 5.31 0 0 1 .213-.227l4.5-4.5a5.25 5.25 0 1 1 7.425 7.425l-1.757 1.757a.75.75 0 1 1-1.06-1.06l1.756-1.757a3.75 3.75 0 0 0 0-5.304ZM5.846 11.773a.75.75 0 0 1 0 1.06l-1.757 1.758a3.75 3.75 0 0 0 5.303 5.304l3.129-3.13a.75.75 0 1 1 1.06 1.061l-3.128 3.13a5.25 5.25 0 1 1-7.425-7.426l1.757-1.757a.75.75 0 0 1 1.061 0Zm2.401.26a.75.75 0 0 1 .957.458c.18.512.474.992.885 1.403.31.311.661.555 1.035.733a.75.75 0 0 1-.647 1.354 5.244 5.244 0 0 1-1.449-1.026 5.232 5.232 0 0 1-1.24-1.965.75.75 0 0 1 .46-.957Z" clip-rule="evenodd" />
                        </svg>
                    </button>

                    <!-- BulletList Button -->
                    <button class="p-2 px-4 rounded-lg" title="Lista com marcadores"
                    @click="editor.chain().focus().toggleBulletList().run()"
                    :disabled="!editor.can().chain().focus().toggleBulletList().run()"
                    :class="{
                        'bg-gray-200 border border-gray-300 dark:bg-gray-700 dark:border-gray-600': editor.isActive('bulletList'),
                        'bg-transparent border border-transparent': !editor.isActive('bulletList')
                    }">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                        </svg>
                    </button>

                    <!-- OrderedList Button -->
                    <button class="p-2 px-4 rounded-lg" title="Lista númerica"
                    @click="editor.chain().focus().toggleOrderedList().run()"
                    :disabled="!editor.can().chain().focus().toggleOrderedList().run()"
                    :class="{
                        'bg-gray-200 border border-gray-300 dark:bg-gray-700 dark:border-gray-600': editor.isActive('orderedList'),
                        'bg-transparent border border-transparent': !editor.isActive('orderedList')
                    }">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M8.242 5.992h12m-12 6.003H20.24m-12 5.999h12M4.117 7.495v-3.75H2.99m1.125 3.75H2.99m1.125 0H5.24m-1.92 2.577a1.125 1.125 0 1 1 1.591 1.59l-1.83 1.83h2.16M2.99 15.745h1.125a1.125 1.125 0 0 1 0 2.25H3.74m0-.002h.375a1.125 1.125 0 0 1 0 2.25H2.99" />
                        </svg>
                    </button>

                    <!-- Eraser Button -->
                    <button class="p-2 px-4 rounded-lg" @click="eraseAllText()" title="Limpar todo o texto">
                        <BackspaceIcon class="size-4" />
                    </button>
                    <!-- Undo Button -->
                    <button class="p-2 px-4 rounded-lg disabled:text-gray-400" title="Reverter ação"
                    @click="editor.chain().focus().undo().run()" :disabled="!editor.can().undo()">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
                        </svg>
                    </button>

                    <!-- Redo Button -->
                    <button class="p-2 px-4 rounded-lg disabled:text-gray-400" title="Refazer ação"
                    @click="editor.chain().focus().redo().run()" :disabled="!editor.can().redo()">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
                            <path stroke-linecap="round" stroke-linejoin="round" d="m15 15 6-6m0 0-6-6m6 6H9a6 6 0 0 0 0 12h3" />
                        </svg>
                    </button>
                    <!-- <button @click="editor.chain().focus().sinkListItem('listItem').run()" :disabled="!editor.can().sinkListItem('listItem')">
                        Sink list item
                      </button>
                      <button @click="editor.chain().focus().liftListItem('listItem').run()" :disabled="!editor.can().liftListItem('listItem')">
                        Lift list item
                      </button> -->
                </div>
                <EditorContent :editor="editor" v-model="form.note_content"/>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
