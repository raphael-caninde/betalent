<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue'
import Button from '@/Components/Button.vue'
import ButtonAura from '@/Pages/Components/ButtonAura.vue';
import InputError from "@/Components/FormComponentes/InputError.vue";
import { toast } from 'vue3-toastify';
import { computed } from "vue";
import { usePage } from '@inertiajs/vue3'
import { useForm } from '@inertiajs/vue3';
import { auth } from "@/Composables/index.js";
import { animateConfetti } from "@/Composables/inertiaCrud.js";
import LoadingSpinner from '@/../../public/img/loading-spinner.svg';

const props = defineProps({
    tool: {
        type: Object
    },
    paymentType: null
})

const page = usePage();
const user = computed(() => page.props.auth.user);
const whatsapp_aura_suporte = computed(() => page.props.whatsapp_aura_suporte);
const link_whatsapp_suporte = `https://wa.me/${whatsapp_aura_suporte.value}?text=Olá, não estou conseguindo efetuar o pagamento. Preciso de ajuda!`

const form = useForm({
    name: user.value.name,
    // value: props.tool.price,
    value: 5.00,
    holderName: '',
    number: '',
    expiryMonth: '',
    expiryYear: '',
    ccv: '',
    email: user.value.email,
    cpfCnpj: '46419220807',
    postalCode: '13506324',
    addressNumber: '540',
    phone: '19981828750',
    customer: user.value.customer,
    userId: user.value.id,
    toolId: props.tool.id,
    toolKey: props.tool.key,
    toolName: props.tool.name,
    description: `Aura - ${props.tool.title}`,
})

function submit() {
    form.post(route("store.pay"), {
        onSuccess: (page) => {
            if(page.props.flash.success){
                let message = `Pagamento efetuado com sucesso! você já pode acessar a ferramenta.`

                if(props.paymentType == 'freeTrial'){
                    message = 'Prontinho! Agora é só usar ;)'
                }

                toast(message, {
                    autoClose: 5000,
                    position: toast.POSITION.TOP_RIGHT,
                    type: toast.TYPE.SUCCESS,
                });

                animateConfetti();
            }

            form.reset();
        },
    });
}
</script>

<template>
    <AuthenticatedLayout title="Boas-vindas">
        <div class="flex flex-col items-center justify-center min-h-screen overflow-hidden max-w-xl mx-auto">
            <div class="space-y-3 w-full">
                <div class="flex justify-center">
                    <img src="/images/logo/logo-aura-quadrado-circular.png" class="w-[60px] shadow-lg rounded-2xl" />
                </div>

                <div class="p-1 sm:p-4" :class="(form.processing) ? 'opacity-60' : ''">
                    <div class="my-3 space-y-3">
                        <p class="text-center text-lg text-gray-500 dark:text-gray-400">
                            Olá, <b>{{ auth.user.name.split(' ')[0] }}</b>!
                        </p>
                        <p class="text-gray-500 dark:text-gray-400">
                            A partir de agora, serei a sua nova parceira de trabalho!
                        </p>
                        <p class="text-gray-500 dark:text-gray-400">
                            Só queria dizer que estou muito animada em te acompanhar nessa jornada e crescer junto com você!
                        </p>
                        <p class="text-gray-500 dark:text-gray-400">
                            Sei que a rotina clínica é puxada e exige muito, mas não se preocupe, ok? Estou aqui para te ajudar ;).
                        </p>
                        <p class="text-gray-500 dark:text-gray-400">
                            Desde já, quero te agradecer por confiar em mim para deixar sua semana mais leve e feliz.
                        </p>
                        <p class="text-gray-500 dark:text-gray-400">
                            Atenciosamente, <br>Aura 💙
                        </p>
                    </div>

                    <div class="mt-6 sm:mt-8 lg:flex lg:items-start lg:gap-12">
                        <div class="flex flex-col w-full justify-center items-center space-y-5">
                            <button @click="submit()" :disabled="form.processing" class="w-full text-center transition duration-300 shadow-lg inline-flex cursor-pointer overflow-hidden text-white bg-aura_blue-main hover:bg-aura_blue-dark hover:shadow-none rounded-2xl group">
                                <!-- Loading spinner svg -->
                                <div class="w-full flex items-center justify-center">
                                    <span v-if="form.processing" class="animate-spin mr-2">
                                        <img :src="LoadingSpinner" alt="Loading..." class="size-5" />
                                    </span>
                                    <div class="w-auto py-2.5 text-center">
                                        <span>{{ (form.processing) ? 'Processando...' : 'Acessar a plataforma' }}</span>
                                    </div>
                                </div>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
