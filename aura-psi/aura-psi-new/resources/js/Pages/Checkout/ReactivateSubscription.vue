<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue'
import Button from '@/Components/Button.vue';
import InputError from "@/Components/FormComponentes/InputError.vue";
import { toast } from 'vue3-toastify';
import { computed } from "vue";
import { usePage } from '@inertiajs/vue3'
import { useForm } from '@inertiajs/vue3';
import RedirectBackButton from '../Components/RedirectBackButton.vue';
import QRCode from '../Components/QRCode.vue';

const props = defineProps({
    tool: {
        type: Object
    },
    paymentType: String,
    qrcodeContent: String,
    pixRandomKey: String,
    subscription_value: Number
})

const page = usePage();
const user = computed(() => page.props.auth.user);

const form = useForm({
    userId: user.value.id,
    name: user.value.name,
    email: user.value.email,
    value: props.subscription_value,
    toolId: props.tool.id,
    toolKey: props.tool.key,
    toolName: props.tool.name,
})

function submit() {
    form.post(route("store.pay"), {
        onSuccess: (page) => {
            let message = `Pagamento efetuado com sucesso! você já pode acessar a ferramenta.`

            if(props.paymentType !== 'creditCard') {
                message = 'Seu pagamento está sendo processado! Obrigado por confiar na Aura, mais uma vez ;)'
            }

            toast(message, {
                autoClose: 5000,
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.SUCCESS,
            });

            form.reset();
        },
        onError: (page) => {
            toast(`Oops, não foi possivel efetuar o pagamento, tente novamente por favor.`, {
                theme: toast.THEME.COLORED,
                autoClose: 4000,
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.ERROR,
            });
        },
    });
}

function copyToClipboard(content){
    if(navigator.clipboard){
        switch (content) {
            case 'qrcode':
                let qrcode = props.qrcode;
                navigator.clipboard.writeText(qrcode)
                .then(() => {
                    // Exibe uma mensagem de sucesso (opcional)
                    toast('Copiado!', {
                        autoClose: 2000,
                        position: toast.POSITION.TOP_RIGHT,
                        type: toast.TYPE.SUCCESS,
                    });

                    setTimeout(() => {
                        toast('Assim que realizar a transferência, por gentileza, nos encaminhe o comprovante para podermos liberar o seu acesso novamente! \n\nPode ser naquele mesmo número que usamos para te enviar as mensagens! \n\nAtenciosamente,\nAura 💙', {
                            autoClose: false,
                            position: toast.POSITION.TOP_RIGHT,
                            type: toast.TYPE.INFO,
                            icon: false,
                        });
                    }, 500)
                })
                .catch(() => {
                    toast('Houve um erro ao copiar o QR Code... você poderia tentar novamente?', {
                        autoClose: 4000,
                        position: toast.POSITION.TOP_RIGHT,
                        type: toast.TYPE.ERROR,
                    });
                });

                break;
            case 'randomKey':
                let randomKey = page.props.pixRandomKey;
                navigator.clipboard.writeText(randomKey)
                .then(() => {
                    // Exibe uma mensagem de sucesso (opcional)
                    toast('Copiado!', {
                        autoClose: 2000,
                        position: toast.POSITION.TOP_RIGHT,
                        type: toast.TYPE.SUCCESS,
                    });

                    setTimeout(() => {
                        toast('Assim que realizar a transferência, por gentileza, nos encaminhe o comprovante para podermos liberar o seu acesso novamente! \n\nPode ser naquele mesmo número que usamos para te enviar as mensagens! \n\nAtenciosamente,\nAura 💙', {
                            autoClose: false,
                            position: toast.POSITION.TOP_RIGHT,
                            type: toast.TYPE.INFO,
                            icon: false,
                        });
                    }, 500)
                })
                .catch(() => {
                    toast('Houve um erro ao copiar a chave... você poderia tentar novamente?', {
                        autoClose: 4000,
                        position: toast.POSITION.TOP_RIGHT,
                        type: toast.TYPE.ERROR,
                    });
                });
                break;
        }
    } else {
        toast('Parece que houve um erro... você poderia tentar novamente?', {
            autoClose: 4000,
            position: toast.POSITION.TOP_RIGHT,
            type: toast.TYPE.ERROR,
        });
    }
}
</script>

<template>
    <AuthenticatedLayout title="Checkout">
        <template #header>
            <div class="flex flex-row items-center justify-between max-w-xl mx-auto gap-4">
                <div class="flex flex-col justify-start space-y-2">
                    <RedirectBackButton type="left" :outline="false" :route="route('myapps.index')" />
                </div>
            </div>
        </template>

        <div class="max-w-xl mx-auto space-y-3">
            <div :class="(form.processing) ? 'opacity-60' : ''">
                <div class="flex items-start gap-12">
                    <div v-if="props.paymentType === 'CREDIT_CARD'">
                        <div class="space-y-4">
                            <div action="#" class="w-full rounded-2xl bg-white p-4 shadow-md dark:border-gray-700 dark:bg-dark-eval-1 sm:p-6 lg:max-w-xl lg:p-4">
                                <span class="text-gray-600 text-sm">Dados do cartão</span>
                                <div class="mb-6 mt-3 grid grid-cols-2 gap-4">
                                    <div class="col-span-2 sm:col-span-1">
                                        <label for="full_name" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"> Nome do titular* </label>
                                        <input v-model="form.holderName" type="text" id="full_name" class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500 dark:focus:ring-primary-500" placeholder="Bonnie Green" required />
                                        <div>
                                            <InputError class="mt-2" :message="form.errors.holderName" />
                                        </div>
                                    </div>

                                    <div class="col-span-2 sm:col-span-1">
                                        <label for="card-number-input" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"> Número do cartão* </label>
                                        <input v-model="form.number" type="text" id="card-number-input" class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 pe-10 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500  dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500 dark:focus:ring-primary-500" v-mask="['#### #### #### ####']" placeholder="xxxx-xxxx-xxxx-xxxx" required />
                                        <div>
                                            <InputError :message="form.errors.number" />
                                        </div>
                                    </div>
                                </div>
                                <div class="grid grid-cols-3 gap-3">
                                    <div>
                                        <label for="card-expiration-input" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Mês* </label>
                                        <div class="relative">
                                            <div class="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3.5">
                                                <svg class="h-4 w-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                                                    <path fill-rule="evenodd" d="M5 5a1 1 0 0 0 1-1 1 1 0 1 1 2 0 1 1 0 0 0 1 1h1a1 1 0 0 0 1-1 1 1 0 1 1 2 0 1 1 0 0 0 1 1h1a1 1 0 0 0 1-1 1 1 0 1 1 2 0 1 1 0 0 0 1 1 2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a2 2 0 0 1 2-2ZM3 19v-7a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm6.01-6a1 1 0 1 0-2 0 1 1 0 0 0 2 0Zm2 0a1 1 0 1 1 2 0 1 1 0 0 1-2 0Zm6 0a1 1 0 1 0-2 0 1 1 0 0 0 2 0Zm-10 4a1 1 0 1 1 2 0 1 1 0 0 1-2 0Zm6 0a1 1 0 1 0-2 0 1 1 0 0 0 2 0Zm2 0a1 1 0 1 1 2 0 1 1 0 0 1-2 0Z" clip-rule="evenodd" />
                                                </svg>
                                            </div>
                                            <input v-model="form.expiryMonth" id="card-expiration-input" type="text" class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 ps-9 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500" placeholder="12" required />
                                        </div>

                                        <InputError class="mt-2" :message="form.errors.expiryMonth" />

                                    </div>
                                    <div>
                                        <label for="card-expiration-input" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Ano* </label>
                                        <div class="relative">
                                            <div class="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3.5">
                                                <svg class="h-4 w-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                                                    <path fill-rule="evenodd" d="M5 5a1 1 0 0 0 1-1 1 1 0 1 1 2 0 1 1 0 0 0 1 1h1a1 1 0 0 0 1-1 1 1 0 1 1 2 0 1 1 0 0 0 1 1h1a1 1 0 0 0 1-1 1 1 0 1 1 2 0 1 1 0 0 0 1 1 2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a2 2 0 0 1 2-2ZM3 19v-7a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm6.01-6a1 1 0 1 0-2 0 1 1 0 0 0 2 0Zm2 0a1 1 0 1 1 2 0 1 1 0 0 1-2 0Zm6 0a1 1 0 1 0-2 0 1 1 0 0 0 2 0Zm-10 4a1 1 0 1 1 2 0 1 1 0 0 1-2 0Zm6 0a1 1 0 1 0-2 0 1 1 0 0 0 2 0Zm2 0a1 1 0 1 1 2 0 1 1 0 0 1-2 0Z" clip-rule="evenodd" />
                                                </svg>
                                            </div>
                                            <input v-model="form.expiryYear" id="card-expiration-input" type="text" class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 ps-9 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500" placeholder="2032" required />

                                        </div>

                                        <InputError class="mt-2" :message="form.errors.expiryYear" />

                                    </div>
                                    <div>
                                        <label for="cvv-input" class="mb-2 flex items-center gap-1 text-sm font-medium text-gray-900 dark:text-white">
                                            CCV*
                                            <button data-tooltip-target="cvv-desc" data-tooltip-trigger="hover" class="text-gray-400 hover:text-gray-900 dark:text-gray-500 dark:hover:text-white">
                                                <svg class="h-4 w-4" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                                    <path fill-rule="evenodd" d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm9.408-5.5a1 1 0 1 0 0 2h.01a1 1 0 1 0 0-2h-.01ZM10 10a1 1 0 1 0 0 2h1v3h-1a1 1 0 1 0 0 2h4a1 1 0 1 0 0-2h-1v-4a1 1 0 0 0-1-1h-2Z" clip-rule="evenodd" />
                                                </svg>
                                            </button>
                                            <div id="cvv-desc" role="tooltip" class="tooltip invisible absolute z-10 inline-block rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white opacity-0 shadow-sm transition-opacity duration-300 dark:bg-gray-700">
                                                The last 3 digits on back of card
                                                <div class="tooltip-arrow" data-popper-arrow></div>
                                            </div>
                                        </label>
                                        <input v-model="form.ccv" type="number" id="cvv-input" aria-describedby="helper-text-explanation" class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500 dark:focus:ring-primary-500" placeholder="•••" required />

                                        <InputError class="mt-2" :message="form.errors.ccv" />
                                    </div>
                                </div>
                            </div>

                            <div action="#" class="w-full rounded-2xl bg-white p-4 shadow-md dark:border-gray-700 dark:bg-dark-eval-1 sm:p-6 lg:max-w-xl lg:p-4">
                                <span class="text-gray-600 text-sm">Dados do titular</span>
                                <div class="mb-6 mt-3 grid grid-cols-2 gap-4">
                                    <div class="col-span-2 sm:col-span-1">
                                        <label for="full_name" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"> CPF ou CNPJ.* </label>
                                        <input v-model="form.cpfCnpj" v-mask="['###.###.###-##', '##.###.###/####-##']" type="text" id="full_name" class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500 dark:focus:ring-primary-500" placeholder="xxx.xxx.xxx-xx" required />
                                        <InputError class="mt-2" :message="form.errors.cpfCnpj" />
                                    </div>

                                    <div class="col-span-2 sm:col-span-1">
                                        <label for="phone-number-input" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"> Celular.* </label>
                                        <input v-model="form.phone" type="text" id="phone-number-input" class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 pe-10 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500  dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500 dark:focus:ring-primary-500" v-mask="['(##) ####-####', '(##) #####-####']" placeholder="(xx) xxxxx-xxxx" required />
                                        <InputError class="mt-2" :message="form.errors.phone" />
                                    </div>

                                    <div>
                                        <label for="card-expiration-input" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">CEP* </label>
                                        <div class="relative">
                                            <input v-model="form.postalCode" v-mask="['#####-###']" id="card-expiration-input" type="text" class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5  text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500" placeholder="xxxxx-xxx" required />
                                            <div>
                                                <InputError class="mt-2" :message="form.errors.postalCode" />
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <label for="numero" class="mb-2 flex items-center gap-1 text-sm font-medium text-gray-900 dark:text-white">
                                            Número do endereço*
                                        </label>
                                        <input v-model="form.addressNumber" type="number" id="numero" aria-describedby="helper-text-explanation" class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500 dark:focus:ring-primary-500" placeholder="***" required />
                                        <div>
                                            <InputError class="mt-2" :message="form.errors.addressNumber" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="mt-6 grow sm:mt-8 lg:mt-0">
                            <div class="w-full rounded-2xl bg-white p-4 shadow-md dark:border-gray-700 dark:bg-dark-eval-1 sm:p-6 lg:max-w-xl lg:p-4">
                                <div class="space-y-2">
                                    <dl class="flex items-center justify-between gap-4">
                                        <dt class="text-base font-normal text-indigo-500  dark:text-indigo-400">{{ props.tool.title }}</dt>
                                        <dd class="text-base font-medium text-gray-900 dark:text-white">{{ props.tool.price }}</dd>
                                    </dl>
                                </div>

                                <dl class="flex items-center justify-between gap-4 border-t border-gray-200 pt-2 dark:border-gray-700">
                                    <dt class="text-base font-bold text-gray-900 dark:text-white">Total</dt>
                                    <dd class="text-base font-bold text-gray-900 dark:text-white">R$ {{ tool.price }}</dd>
                                </dl>
                            </div>

                            <div class="flex my-5 justify-end">
                                <a @click="submit()" :disabled="true" class="transition-all duration-300 inline-flex cursor-pointer overflow-hidden text-white bg-indigo-900 rounded-2xl shadow-md group w-full text-center">
                                <span class="transition-all duration-300 px-3.5 py-2 text-white bg-indigo-500 group-hover:bg-aura_blue-main flex items-center justify-center">
                                    <svg v-show="!form.processing" class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
                                    </svg>
                                    <svg v-show="form.processing" xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
                                        <rect width="10" height="10" x="1" y="1" fill="currentColor" rx="1">
                                            <animate id="svgSpinnersBlocksShuffle30" fill="freeze" attributeName="x" begin="0;svgSpinnersBlocksShuffle3b.end" dur="0.2s" values="1;13" />
                                            <animate id="svgSpinnersBlocksShuffle31" fill="freeze" attributeName="y" begin="svgSpinnersBlocksShuffle38.end" dur="0.2s" values="1;13" />
                                            <animate id="svgSpinnersBlocksShuffle32" fill="freeze" attributeName="x" begin="svgSpinnersBlocksShuffle39.end" dur="0.2s" values="13;1" />
                                            <animate id="svgSpinnersBlocksShuffle33" fill="freeze" attributeName="y" begin="svgSpinnersBlocksShuffle3a.end" dur="0.2s" values="13;1" />
                                        </rect>
                                        <rect width="10" height="10" x="1" y="13" fill="currentColor" rx="1">
                                            <animate id="svgSpinnersBlocksShuffle34" fill="freeze" attributeName="y" begin="svgSpinnersBlocksShuffle30.end" dur="0.2s" values="13;1" />
                                            <animate id="svgSpinnersBlocksShuffle35" fill="freeze" attributeName="x" begin="svgSpinnersBlocksShuffle31.end" dur="0.2s" values="1;13" />
                                            <animate id="svgSpinnersBlocksShuffle36" fill="freeze" attributeName="y" begin="svgSpinnersBlocksShuffle32.end" dur="0.2s" values="1;13" />
                                            <animate id="svgSpinnersBlocksShuffle37" fill="freeze" attributeName="x" begin="svgSpinnersBlocksShuffle33.end" dur="0.2s" values="13;1" />
                                        </rect>
                                        <rect width="10" height="10" x="13" y="13" fill="currentColor" rx="1">
                                            <animate id="svgSpinnersBlocksShuffle38" fill="freeze" attributeName="x" begin="svgSpinnersBlocksShuffle34.end" dur="0.2s" values="13;1" />
                                            <animate id="svgSpinnersBlocksShuffle39" fill="freeze" attributeName="y" begin="svgSpinnersBlocksShuffle35.end" dur="0.2s" values="13;1" />
                                            <animate id="svgSpinnersBlocksShuffle3a" fill="freeze" attributeName="x" begin="svgSpinnersBlocksShuffle36.end" dur="0.2s" values="1;13" />
                                            <animate id="svgSpinnersBlocksShuffle3b" fill="freeze" attributeName="y" begin="svgSpinnersBlocksShuffle37.end" dur="0.2s" values="1;13" />
                                        </rect>
                                    </svg>

                                </span>
                                    <div class="w-full py-2.5 text-center">
                                        <span>{{ (form.processing) ? 'Processando...' : 'Finalizar Pagamento' }}</span>
                                    </div>
                                </a>
                            </div>
                        </div>
                    </div>

                    <div v-if="props.paymentType === 'PIX'" class="flex flex-col w-full justify-center items-center space-y-5">
                        <div class="w-full rounded-2xl shadow-md bg-white dark:bg-dark-eval-1 p-4 space-y-5 overflow-hidden">
                            <!-- QR CODE -->
                            <div class="w-full space-y-4">
                                <p class="w-full text-center font-semibold text-lg">
                                    Use o QR Code do PIX para pagar
                                </p>
                                <p class="max-w-sm mx-auto text-center text-sm">
                                    Abra o app em que vai fazer a transferência, escaneie a imagem ou cole o código do QR Code
                                </p>
                                <div class="mx-auto flex items-center justify-center">
                                    <QRCode :value="props.qrcodeContent" class="w-60 h-60"/>
                                </div>
                                <div class="w-full flex items-center justify-center">
                                    <Button @click="copyToClipboard('qrcode')" class="w-60">
                                        <p class="w-full flex items-center justify-center gap-2">
                                            Copiar QR Code
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                                                <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 8.25V6a2.25 2.25 0 0 0-2.25-2.25H6A2.25 2.25 0 0 0 3.75 6v8.25A2.25 2.25 0 0 0 6 16.5h2.25m8.25-8.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-7.5A2.25 2.25 0 0 1 8.25 18v-1.5m8.25-8.25h-6a2.25 2.25 0 0 0-2.25 2.25v6" />
                                            </svg>
                                        </p>
                                    </Button>
                                </div>
                            </div>

                            <!-- DIVISOR -->
                            <div class="border-t border-gray-200 dark:border-gray-600"></div>

                            <!-- CHAVE PIX -->
                            <div class="w-full space-y-4 px-0 sm:px-4">
                                <p class="w-full text-center text-lg">
                                    Ou use <strong>a chave Pix</strong>
                                </p>

                                <div class="w-full text-sm sm:text-base flex items-center justify-between">
                                    <p class="font-bold">Chave Pix</p>
                                    <button @click="copyToClipboard('randomKey')" class="text-indigo-500 hover:underline dark:hover:text-white transition duration-300">
                                        <p class="w-full flex flex-row items-center justify-center gap-2">
                                            Chave Aleatória
                                            <span>
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                                                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 8.25V6a2.25 2.25 0 0 0-2.25-2.25H6A2.25 2.25 0 0 0 3.75 6v8.25A2.25 2.25 0 0 0 6 16.5h2.25m8.25-8.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-7.5A2.25 2.25 0 0 1 8.25 18v-1.5m8.25-8.25h-6a2.25 2.25 0 0 0-2.25 2.25v6" />
                                                </svg>
                                            </span>
                                        </p>
                                    </button>
                                </div>

                                <div class="w-full text-sm sm:text-base flex items-center justify-between">
                                    <p class="font-bold">Nome</p>
                                    <p>Samuel Senne Vasconcellos</p>
                                </div>

                                <div class="w-full text-sm sm:text-base flex items-center justify-between">
                                    <p class="font-bold">CPF</p>
                                    <p>***.608.999-**</p>
                                </div>

                                <div class="w-full text-sm sm:text-base flex items-center justify-between">
                                    <p class="font-bold">Banco</p>
                                    <p>260 - Nu Pagamentos S.A. <br> - Instituição de Pagamento</p>
                                </div>
                            </div>
                        </div>

                        <button @click="submit()" :disabled="form.processing" class="transition duration-300 shadow-lg inline-flex cursor-pointer overflow-hidden text-white bg-aura_blue-main hover:bg-aura_blue-dark rounded-2xl shadow-md group w-full text-center">
                            <span class="transition duration-300 px-3.5 py-2 text-white flex items-center justify-center">
                                <!-- <svg v-show="!form.processing" class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
                                </svg> -->

                                <svg v-show="form.processing" xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
                                    <rect width="10" height="10" x="1" y="1" fill="currentColor" rx="1">
                                        <animate id="svgSpinnersBlocksShuffle30" fill="freeze" attributeName="x" begin="0;svgSpinnersBlocksShuffle3b.end" dur="0.2s" values="1;13" />
                                        <animate id="svgSpinnersBlocksShuffle31" fill="freeze" attributeName="y" begin="svgSpinnersBlocksShuffle38.end" dur="0.2s" values="1;13" />
                                        <animate id="svgSpinnersBlocksShuffle32" fill="freeze" attributeName="x" begin="svgSpinnersBlocksShuffle39.end" dur="0.2s" values="13;1" />
                                        <animate id="svgSpinnersBlocksShuffle33" fill="freeze" attributeName="y" begin="svgSpinnersBlocksShuffle3a.end" dur="0.2s" values="13;1" />
                                    </rect>
                                    <rect width="10" height="10" x="1" y="13" fill="currentColor" rx="1">
                                        <animate id="svgSpinnersBlocksShuffle34" fill="freeze" attributeName="y" begin="svgSpinnersBlocksShuffle30.end" dur="0.2s" values="13;1" />
                                        <animate id="svgSpinnersBlocksShuffle35" fill="freeze" attributeName="x" begin="svgSpinnersBlocksShuffle31.end" dur="0.2s" values="1;13" />
                                        <animate id="svgSpinnersBlocksShuffle36" fill="freeze" attributeName="y" begin="svgSpinnersBlocksShuffle32.end" dur="0.2s" values="1;13" />
                                        <animate id="svgSpinnersBlocksShuffle37" fill="freeze" attributeName="x" begin="svgSpinnersBlocksShuffle33.end" dur="0.2s" values="13;1" />
                                    </rect>
                                    <rect width="10" height="10" x="13" y="13" fill="currentColor" rx="1">
                                        <animate id="svgSpinnersBlocksShuffle38" fill="freeze" attributeName="x" begin="svgSpinnersBlocksShuffle34.end" dur="0.2s" values="13;1" />
                                        <animate id="svgSpinnersBlocksShuffle39" fill="freeze" attributeName="y" begin="svgSpinnersBlocksShuffle35.end" dur="0.2s" values="13;1" />
                                        <animate id="svgSpinnersBlocksShuffle3a" fill="freeze" attributeName="x" begin="svgSpinnersBlocksShuffle36.end" dur="0.2s" values="1;13" />
                                        <animate id="svgSpinnersBlocksShuffle3b" fill="freeze" attributeName="y" begin="svgSpinnersBlocksShuffle37.end" dur="0.2s" values="1;13" />
                                    </rect>
                                </svg>

                            </span>
                            <div class="w-full py-2.5 text-center">
                                <span>{{ (form.processing) ? 'Processando...' : 'Já paguei!' }}</span>
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
