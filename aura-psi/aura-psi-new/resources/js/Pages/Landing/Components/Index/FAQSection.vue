<script setup>
import { ref } from 'vue';
import { Link } from '@inertiajs/vue3';

const faqs = [
    {
        question: 'Como funciona o envio de mensagens automáticas?',
        answer: 'A Aura envia automaticamente mensagens via WhatsApp para confirmar sessões e lembrar sobre pagamentos pendentes. Você pode personalizar o texto e horário dos envios, ou até mesmo desativar essa função se preferir.'
    },
    {
        question: 'Meus dados e os dos pacientes estão seguros?',
        answer: 'Absolutamente! Utilizamos criptografia de ponta a ponta e seguimos rigorosamente a LGPD, o Conselho de Ética e o Conselho Federal de Psicologia. Seus prontuários são protegidos por senha e apenas você tem acesso a eles.'
    },
    {
        question: 'Preciso baixar algum aplicativo?',
        answer: 'Não! Mas se quiser, também temos um app da Aura. Basta clicar no botão de download no topo da página.'
    },
    {
        question: 'Como são feitas as cobranças aos pacientes?',
        answer: 'A Aura envia lembretes educados sobre pagamentos pendentes via WhatsApp. Você define quando e como quer que as mensagens sejam enviadas. O pagamento continua sendo feito diretamente a você, da forma que preferir.'
    },
    {
        question: 'Posso testar antes de assinar?',
        answer: 'Claro! Oferecemos um período gratuito para você conhecer todas as funcionalidades da Aura. Não precisa cadastrar cartão de crédito.'
    },
    {
        question: 'E se eu precisar de ajuda?',
        answer: 'Nosso suporte está sempre disponível para te ajudar! Você pode nos contatar por WhatsApp ou email, e respondemos rapidinho.'
    }
];

const openIndex = ref(null);

const toggleFaq = (index) => {
    openIndex.value = openIndex.value === index ? null : index;
};
</script>

<template>
    <section class="py-24 bg-gray-100 dark:bg-dark-eval-0">
        <div class="max-w-4xl mx-auto px-6">
            <!-- Cabeçalho -->
            <div class="text-center mb-16">
                <h2 class="text-3xl md:text-4xl font-bold mb-6">
                    Perguntas Frequentes
                </h2>
                <p class="text-gray-600 dark:text-gray-400">
                    Tire suas dúvidas sobre a Aura
                </p>
            </div>

            <!-- Lista de FAQs -->
            <div class="space-y-4">
                <div
                    v-for="(faq, index) in faqs"
                    :key="index"
                    class="bg-white dark:bg-gray-800 rounded-xl shadow-sm"
                >
                    <!-- Pergunta (Cabeçalho) -->
                    <button
                        @click="toggleFaq(index)"
                        class="w-full text-left px-6 py-4 flex items-center justify-between focus:outline-none"
                    >
                        <h3 class="font-medium text-lg text-gray-900 dark:text-white">
                            {{ faq.question }}
                        </h3>
                        <!-- Ícone de + ou - -->
                        <span 
                            class="ml-6 flex-shrink-0 text-gray-400"
                            :class="{ 'transform rotate-45': openIndex === index }"
                        >
                            <svg class="h-6 w-6 transition-transform duration-300" viewBox="0 0 24 24">
                                <path
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-linecap="round"
                                    stroke-width="2"
                                    d="M12 5v14M5 12h14"
                                />
                            </svg>
                        </span>
                    </button>

                    <!-- Resposta -->
                    <div
                        v-show="openIndex === index"
                        class="px-6 pb-4"
                    >
                        <p class="text-gray-600 dark:text-gray-400">
                            {{ faq.answer }}
                        </p>
                    </div>
                </div>
            </div>

            <!-- CTA Final -->
            <div class="text-center mt-12">
                <p class="text-gray-600 dark:text-gray-400 mb-4">
                    Ainda tem dúvidas?
                </p>
                <Link
                    :href="route('contact')"
                    class="inline-flex items-center text-indigo-600 dark:text-indigo-400 font-medium hover:text-indigo-500"
                >
                    Fale com a gente
                    <svg
                        class="ml-2 w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M14 5l7 7m0 0l-7 7m7-7H3"
                        />
                    </svg>
                </Link>
            </div>
        </div>
    </section>
</template>

<style scoped>
.transform {
    transition: transform 0.3s ease;
}
</style>