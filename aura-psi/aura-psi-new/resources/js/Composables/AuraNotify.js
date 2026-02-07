import {router, usePage} from "@inertiajs/vue3";
import { toast } from "vue3-toastify";
import {computed } from "vue";

const page = usePage();
const user = computed(() => page.props.auth.user);
const pageProps = computed(() => page.props);

export function sendBillingReminder(register) {
    register.isProcessing = true;
    router.visit(route('finances.notify'), {
        method: 'post',
        data: register,
        replace: false,
        preserveState: true,
        preserveScroll: true,
        only: [],
        onSuccess:() => {
            register.isProcessing = true;
            toast(`Cobrança Nº ${register.id} foi enviada!`, {
                autoClose: 4000,
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.INFO,
            });
        },
        onError: () => {
            register.isProcessing = false;
            toast(`${pageProps.value.errors[0]}`, {
                autoClose: 6000,
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.ERROR,
            });
        }
    });

}

// Função para registrar o listener do WebSocket
export function listenForEvent(finances){
    window.Echo.private(`Processed.Notify.Whatsapp.${user.value.id}`)
        .listen('ProcessedNotifyWhatsapp', (e) => {
            console.log(e);

            console.log(finances);
            const finance = finances.data.find(item => item.id === e.finance_id);

            if (finance) {
                finance.isProcessing = false;

                if (e.status) {
                    toast(`A cobrança da sessão Nº${e.finance_id} foi entregue com sucesso!`, {
                        autoClose: 4000,
                        position: toast.POSITION.TOP_RIGHT,
                        type: toast.TYPE.SUCCESS,
                    });
                } else {
                    toast(`Não foi possível entregar a cobrança da sessão
                    Nº${e.finance_id}. Se o problema persistir, entre em contato com o suporte.`, {
                        autoClose: 4000,
                        position: toast.POSITION.TOP_RIGHT,
                        type: toast.TYPE.ERROR,
                    });
                }
            }
        });
}


