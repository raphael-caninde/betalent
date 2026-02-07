<script setup>
import { Head, Link } from '@inertiajs/vue3';
import ApplicationLogo from '@/Components/ApplicationLogo.vue';
import Button from '@/Components/Button.vue';
import Dropdown from '@/Components/Dropdown.vue';
import DropdownLink from '@/Components/DropdownLink.vue';
// import { Carousel, Slide, Pagination } from 'vue3-carousel';
import { isDark, toggleDarkMode } from '@/Composables';
import { SunIcon, MoonIcon } from '@heroicons/vue/outline';
import 'vue3-carousel/dist/carousel.css';
import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';

const config = {
    autoplay: 5000,
    wrapAround: true,
    pauseAutoplayOnHover: true,
};

const slides = [
    {
        title: 'Agendamentos organizados',
        content: 'Agenda instável é uma coisa, bagunçada é outra... e eu sei lidar com ambas ;)'
    },
    {
        title: 'Pagamentos sob controle',
        content: 'Te ajudo a organizar as sessões que precisam ser pagas e as que já foram.'
    },
    {
        title: 'Mensagens automáticas',
        content: 'Notifico os seus pacientes sobre as sessões agendadas e os pagamentos em aberto ;)'
    },
    {
        icon: '',
        title: 'Documentos seguros',
        content: 'Todos os seus documentos criptografados e protegidos por senha.'
    },
    // {
    //     title: 'Organização',
    //     content: 'Rotina instável é uma coisa, rotina bagunçada é outra... eu faço a faxina!'
    // },
    // {
    //     title: 'Tranquilidade',
    //     content: 'Comigo, você tem mais tempo para se dedicar no que realmente importa.'
    // },
    // {
    //     title: 'Profissionalismo',
    //     content: 'Seus pacientes veem profissionalismo nos atendimentos? Comigo sim :)'
    // },
];

const assetUrl = window.location.origin;

const page = usePage();
const user = computed(() => page.props.auth.user);

</script>

<template>
    <Head title="Olá" />

    <body class="bg-gray-100 dark:bg-dark-eval-0 dark:text-gray-100">
        <header>
            <nav class="fixed overflow-hidden z-20 w-full bg-white dark:bg-dark-eval-2 border-b border-gray-300 dark:border-gray-600 border-x backdrop-blur-md">
                <div class="px-6 m-auto max-w-6xl 2xl:px-0">
                    <div class="flex flex-wrap sm:flex-row items-center justify-between py-2 sm:py-4">
                        <div class="w-full items-center flex justify-between md:w-fit">
                            <Link :href="route('landing-page')">
                                <ApplicationLogo class="w-10 h-10" />
                            </Link>
                          
                            <div class="flex md:hidden space-x-2">
                                <div v-if="!user" class="flex flex-row gap-4">
                                    <Link  :href="route('login')" class="w-full h-9 md:w-fit dark:text-gray-300 text-gray-600 group flex items-center rounded-md hover:bg-gray-100 dark:hover:bg-gray-500 transition duration-300 lg:text-sm lg:h-8 px-3.5 justify-center">
                                        <span>Entrar</span>
                                    </Link>
                                    <Link  :href="route('register')" class="w-full bg-aura_blue-main text-white h-9 lg:w-fit flex items-center relative rounded-2xl shadow-md hover:bg-aura_blue-dark dark:border-none transition duration-300 lg:text-sm lg:h-8 px-3 justify-center">
                                        <span>Criar conta</span>
                                    </Link>
                                </div>
                                <div v-if="user" class="flex flex-row gap-4">
                                    <Link :href="route('dashboard')"  class="w-full bg-aura_blue-main text-white h-9 lg:w-fit flex items-center relative rounded-2xl shadow-md hover:bg-aura_blue-dark dark:border-none transition duration-300 lg:text-sm lg:h-8 px-3 justify-center">
                                        <span>Minha Conta</span>
                                    </Link>
                                </div>

                                <Button
                                    iconOnly
                                    variant="secondary"
                                    type="button"
                                    @click="() => { toggleDarkMode() }"
                                    v-slot="{ iconSizeClasses }"
                                    class="bg-white shadow-none px-2 py-0 hover:bg-transparent rounded-sm hover:text-gray-800 dark:bg-transparent"
                                    srText="Toggle dark mode"
                                >
                                    <MoonIcon
                                        v-show="!isDark"
                                        aria-hidden="true"
                                        :class="iconSizeClasses"
                                    />
                                    <SunIcon
                                        v-show="isDark"
                                        aria-hidden="true"
                                        :class="iconSizeClasses"
                                    />
                                </Button>
                            </div>
                        </div>
                        <div class="w-full h-0 hidden md:visible md:w-fit flex-wrap justify-center items-center space-y-8 md:space-y-0 md:flex md:h-fit md:flex-nowrap">
                            <div class="w-full gap-4 py-0 items-center flex flex-row space-y-0 pl-2">
                                <div v-if="!user" class="flex flex-row gap-4">
                                    <Link  :href="route('login')" class="w-full h-9 md:w-fit dark:text-gray-300 text-gray-600 group flex items-center rounded-md hover:bg-gray-100 dark:hover:bg-gray-500 transition duration-300 lg:text-sm lg:h-8 px-3.5 justify-center">
                                        <span>Entrar</span>
                                    </Link>
                                    <Link  :href="route('register')" class="w-full bg-aura_blue-main text-white h-9 lg:w-fit flex items-center relative rounded-2xl shadow-md hover:bg-aura_blue-dark dark:border-none transition duration-300 lg:text-sm lg:h-8 px-3 justify-center">
                                        <span>Criar conta</span>
                                    </Link>
                                </div>
                                <div v-if="user" class="flex flex-row gap-4">
                                    <Link :href="route('dashboard')"  class="w-full bg-aura_blue-main text-white h-9 lg:w-fit flex items-center relative rounded-2xl shadow-md hover:bg-aura_blue-dark dark:border-none transition duration-300 lg:text-sm lg:h-8 px-3 justify-center">
                                        <span>Minha Conta</span>
                                    </Link>
                                </div>
                                <Button
                                    iconOnly
                                    variant="secondary"
                                    type="button"
                                    @click="() => { toggleDarkMode() }"
                                    v-slot="{ iconSizeClasses }"
                                    class="bg-white shadow-none px-2 py-0 hover:bg-transparent rounded-sm hover:text-gray-800 dark:bg-transparent"
                                    srText="Toggle dark mode"
                                >
                                    <MoonIcon
                                        v-show="!isDark"
                                        aria-hidden="true"
                                        :class="iconSizeClasses"
                                    />
                                    <SunIcon
                                        v-show="isDark"
                                        aria-hidden="true"
                                        :class="iconSizeClasses"
                                    />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </header>

        <main class="overflow-hidden z-10">
            <!-- Título + tríade -->
            <section>
                <div class="pt-36">
                    <div class="overflow-hidden mx-auto px-4 sm:px-6 max-w-5xl">
                        <div class="text-center sm:mx-auto sm:w-10/12 lg:mr-auto lg:mt-0 lg:w-4/5">
                            <h1 class="mt-8 text-wrap text-2xl md:text-5xl font-semibold text-gray-950 dark:text-white xl:text-5xl">
                                Olá, psi! Aqui é a <span class="text-indigo-600">Aura.</span>
                            </h1>
                            <p class="text-lg text-wrap mx-auto mt-4 max-w-5xl text-gray-700 dark:text-gray-300">
                                Comigo, a sua vida fica <span class="text-indigo-600 font-semibold">muito fácil.</span>
                            </p>
                        </div>
                        <div class="mt-12">
                            <FeatureCarousel :slides="slides" :autoplay-interval="5000" />
                        </div>
                    </div>
                </div>
            </section>

            <!-- Tudo o que você precisa -->
            <section>
                <div class="pt-20 mx-auto max-w-8xl text-gray-500 space-y-12">
                    <div>
                        <h2 class="text-center text-2xl text-gray-950 dark:text-white font-semibold">Tudo isso em um único lugar.</h2>
                        <p class="text-center mt-2 text-gray-700 dark:text-gray-300">
                            Sem enrolação. Verdadeiramente fácil.
                        </p>
                    </div>

                    <img v-show="!isDark" class="w-full rounded-md object-cover transition duration-300 opacity-100" alt="Slide Image" :src="`${assetUrl}/images/landing_page/light_mode/multiplatform_light.png`" loading="lazy">
                    <img v-show="isDark" class="w-full rounded-md object-cover transition duration-300 opacity-100" alt="Slide Image" :src="`${assetUrl}/images/landing_page/dark_mode/multiplatform_dark.png`" loading="lazy">

                    <div class="px-6 pt-8 items-center">
                        <Link :href="route('register')" class="w-fit mx-auto mt-5 bg-aura_blue-main text-white px-4 py-2 text-lg flex items-center relative rounded-2xl shadow-lg hover:bg-aura_blue-dark transition duration-300 justify-center">
                            <span>Quero criar a minha conta</span>
                        </Link>
                    </div>
                </div>
            </section>

            <!-- Whatsapp Screenshots -->
            <section>
                <div class="pt-24 mx-auto max-w-6xl text-gray-500 space-y-12 px-6">
                    <h2 class="text-center text-2xl sm:text-3xl text-gray-950 dark:text-white font-semibold">Para os seus pacientes</h2>

                    <div class="w-full grid grid-cols-1 sm:grid-cols-3">
                        <div>
                            <h2 class="text-left text-lg sm:text-2xl text-gray-950 dark:text-white font-semibold">Confirmação de Sessão</h2>
                            <p class="text-left mt-2 text-gray-700 dark:text-gray-300">
                                Se você costuma enviá-las, saiba que agora você pode deixar isso comigo e aproveitar o tempo livre para fazer outras coisas...
                                <br><br>
                                Mas se quiser manter como está, tudo bem também!
                                <br><br>
                                Ah, e o texto é 100% personalizável, assim como a data e o horário em que serão enviadas.
                            </p>
                        </div>
                        <div class="col-span-2">
                            <img v-show="!isDark"
                                class="w-fit h-[700px] mx-auto rounded-md object-cover"
                                alt="Imagem do lembrete automático"
                                :src="`${assetUrl}/images/landing_page/light_mode/appointment_automatic_reminder_light.png`"
                                loading="lazy"
                            />

                            <img v-show="isDark"
                                class="w-fit h-[700px] mx-auto rounded-md object-cover"
                                alt="Imagem do lembrete automático"
                                :src="`${assetUrl}/images/landing_page/dark_mode/appointment_automatic_reminder_dark.png`"
                                loading="lazy"
                            />
                        </div>
                    </div>

                    <div class="w-full grid grid-cols-1 sm:grid-cols-3">
                        <div>
                            <h2 class="text-left text-lg sm:text-2xl text-gray-950 dark:text-white font-semibold">Cobrança da Sessão</h2>
                            <p class="text-left mt-2 text-gray-700 dark:text-gray-300">
                                Se você não se sente bem em ficar pedindo para os pacientes te pagarem, seu problema está resolvido!
                                <br><br>
                                Eu cuido dessa parte sem NEM tocar no dinheiro do paciente. Apenas envio a cobrança e o paciente te envia o pagamento.
                                <br><br>
                                Não tem segredo nenhum!
                            </p>
                        </div>

                        <div class="col-span-2">
                            <img v-show="!isDark"
                                class="w-fit h-[700px] mx-auto rounded-md object-cover"
                                alt="Imagem do lembrete automático"
                                :src="`${assetUrl}/images/landing_page/light_mode/appointment_automatic_billing_light.png`"
                                loading="lazy"
                                height="200px"
                            />
                            <img v-show="isDark"
                                class="w-fit h-[700px] mx-auto rounded-md object-cover"
                                alt="Imagem do lembrete automático"
                                :src="`${assetUrl}/images/landing_page/dark_mode/appointment_automatic_billing_dark.png`"
                                loading="lazy"
                                height="200px"
                            />
                        </div>
                    </div>

                    <div class="w-full grid grid-cols-1 sm:grid-cols-3">
                        <div>
                            <h2 class="text-left text-lg sm:text-2xl text-gray-950 dark:text-white font-semibold">Cobrança do Pacote</h2>
                            <p class="text-left mt-2 text-gray-700 dark:text-gray-300">
                                Além de cobrar as sessões avulsas, também faço a cobrança dos pacotes.
                                <br><br>
                                Nos dois casos, o texto também é 100% personalizável, bem como as datas e os horários dos envios.
                                <br><br>
                                Novamente, caso não queira que eu faça esses envios, está tudo bem! Não farei.
                                <br><br>
                            </p>
                        </div>
                        <div class="col-span-2">
                            <img v-show="!isDark"
                                class="w-fit h-[700px] mx-auto rounded-md object-cover"
                                alt="Imagem do lembrete automático"
                                :src="`${assetUrl}/images/landing_page/light_mode/package_automatic_billing_light.png`"
                                loading="lazy"
                            />

                            <img v-show="isDark"
                                class="w-fit h-[700px] mx-auto rounded-md object-cover"
                                alt="Imagem do lembrete automático"
                                :src="`${assetUrl}/images/landing_page/dark_mode/package_automatic_billing_dark.png`"
                                loading="lazy"
                            />
                        </div>
                    </div>

                    <h2 class="text-center text-2xl sm:text-3xl text-gray-950 dark:text-white font-semibold">Para você</h2>

                    <div class="w-full grid grid-cols-1 sm:grid-cols-3">
                        <div>
                            <h2 class="text-left text-lg sm:text-2xl text-gray-950 dark:text-white font-semibold">Acompanhamento Instantâneo.</h2>
                            <p class="text-left mt-2 text-gray-700 dark:text-gray-300">
                                Assim que um paciente confirmar ou cancelar uma sessão, <strong class="text-indigo-600">te avisarei no mesmo milésimo</strong>!
                                <br><br>
                                Quero que saiba exatamente o que está rolando.
                            </p>
                        </div>
                        <div class="col-span-2">
                            <img v-show="!isDark"
                                class="w-fit h-[700px] mx-auto rounded-md object-cover"
                                alt="Imagem do lembrete automático"
                                :src="`${assetUrl}/images/landing_page/light_mode/appointment_confirmed_light.png`"
                                loading="lazy"
                            />

                            <img v-show="isDark"
                                class="w-fit h-[700px] mx-auto rounded-md object-cover"
                                alt="Imagem do lembrete automático"
                                :src="`${assetUrl}/images/landing_page/dark_mode/appointment_confirmed_dark.png`"
                                loading="lazy"
                            />
                        </div>
                    </div>

                    <Link :href="route('register')" class="flex mx-auto mt-24 bg-aura_blue-main text-white px-4 py-2 text-lg w-fit rounded-2xl shadow-xl hover:bg-aura_blue-dark transition duration-300 justify-center">
                        <span>Quero me cadastrar</span>
                    </Link>
                </div>
            </section>

            <!-- Depoimentos -->
            <section>
                <div class="py-24">
                    <div class="mx-auto px-6 max-w-6xl text-gray-500">
                        <div class="text-center">
                            <h2 class="text-3xl text-gray-950 dark:text-white font-semibold">Amada pela comunidade</h2>
                            <p class="mt-6 text-gray-700 dark:text-gray-300">O que psis estão dizendo da Aura:</p>
                        </div>
                        <div class="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-3">
                            <div class="space-y-3">
                                <div class="p-4 rounded-xl shadow-md border bg-white border-gray-200 dark:bg-dark-eval-1 dark:border-dark-eval-2 group">
                                    <div class="flex gap-3">
                                        <span class="relative block rounded-md text-lg size-10">
                                            <img
                                                class="h-full w-full rounded-md object-cover"
                                                alt="Ana Bonesi"
                                                :src="`${assetUrl}/images/landing_page/fotos_depoimentos/ana_bonesi.png`"
                                                loading="lazy"
                                                width="120"
                                                height="120">
                                        </span>
                                        <div class="w-[calc(100%-3.25rem)]">
                                            <h3 class="font-medium text-gray-950 dark:text-white">Ana Beatriz Bonesi</h3>
                                            <span class="block text-sm tracking-wide text-gray-600 dark:text-gray-400">CRP 08/40359</span>
                                            <blockquote class="mt-3">
                                                <p class="text-gray-700 dark:text-gray-300">
                                                    Com a Aura posso começar a semana com leveza e despreocupada, sabendo que meus pacientes foram bem atendidos quanto aos seus agendamentos, e que os pagamentos estarão em ordem.
                                                    Toda tarefa delegada a plataforma é importantíssima para que eu possa focar no que realmente importa, a clínica!
                                                    Virou sinônimo de qualidade de vida na profissão, não vivo sem 🤍
                                                </p>
                                            </blockquote>
                                        </div>
                                    </div>
                                </div>

                                <div class="p-4 rounded-xl shadow-md border bg-white border-gray-200 dark:bg-dark-eval-1 dark:border-dark-eval-2 group">
                                    <div class="flex gap-3">
                                        <span class="relative block rounded-md text-lg size-10">
                                            <img
                                                class="h-full w-full rounded-md object-cover"
                                                alt="Fernanda Figueiredo"
                                                :src="`${assetUrl}/images/landing_page/fotos_depoimentos/fernanda_figueiredo.png`"
                                                loading="lazy"
                                                width="120"
                                                height="120">
                                        </span>
                                        <div class="w-[calc(100%-3.25rem)]">
                                            <h3 class="font-medium text-gray-950 dark:text-white">Fernanda Figueiredo</h3>
                                            <span class="block text-sm tracking-wide text-gray-600 dark:text-gray-400">CRP 08/38194</span>
                                            <blockquote class="mt-3">
                                                <p class="text-gray-700 dark:text-gray-300">
                                                    Minha experiência com a Aura foi inovador, eu pude visualizar as sessões e os respectivos valores, associados às confirmações automáticas dos atendimentos… uma plataforma completa para quem tem dificuldades de administrar ou gerenciar qualquer aspecto relacionado à clínica da psicologia.
                                                </p>
                                            </blockquote>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="space-y-3">
                                <div class="p-4 rounded-xl shadow-md border bg-white border-gray-200 dark:bg-dark-eval-1 dark:border-dark-eval-2 group">
                                    <div class="flex gap-3">
                                        <span class="relative block rounded-md text-lg size-10">
                                            <img
                                                class="h-full w-full rounded-md object-cover"
                                                alt="John Doe"
                                                :src="`${assetUrl}/images/landing_page/fotos_depoimentos/mariana_sanches.png`"
                                                loading="lazy"
                                                width="120"
                                                height="120">
                                        </span>
                                        <div class="w-[calc(100%-3.25rem)]">
                                            <h3 class="font-medium text-gray-950 dark:text-white">Mariana Sanches</h3>
                                            <span class="block text-sm tracking-wide text-gray-600 dark:text-gray-400">CRP 08/41781</span>
                                            <blockquote class="mt-3">
                                                <p class="text-gray-700 dark:text-gray-300">
                                                    Com a utilização da Aura, percebo uma melhora significativa na minha produtividade tanto no trabalho quanto nos estudos.
                                                    Sua facilidade de uso e automação permitem que eu gerencie agendamentos, confirmações de sessões e pagamentos em apenas alguns minutos do meu dia, o que me proporciona mais tempo livre e me permite priorizar ainda mais os meus clientes.
                                                    Além de todas as suas funcionalidades, as características únicas da Aura conferem um aspecto profissional aos psicólogos que fazem parte da plataforma. Uso e recomendo a utilização da Aura!
                                                </p>
                                            </blockquote>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="space-y-3">
                                <div class="p-4 rounded-xl shadow-md border bg-white border-gray-200 dark:bg-dark-eval-1 dark:border-dark-eval-2 group">
                                    <div class="flex gap-3">
                                        <span class="relative block rounded-md text-lg size-10">
                                            <img
                                                class="h-full w-full rounded-md object-cover"
                                                alt="Luisa Medina"
                                                :src="`${assetUrl}/images/landing_page/fotos_depoimentos/luisa_medina.png`"
                                                loading="lazy"
                                                width="120"
                                                height="120">
                                        </span>
                                        <div class="w-[calc(100%-3.25rem)]">
                                            <h3 class="font-medium text-gray-950 dark:text-white">Luisa Medina</h3>
                                            <span class="block text-sm tracking-wide text-gray-600 dark:text-gray-400">CRP 08/24231</span>
                                            <blockquote class="mt-3">
                                                <p class="text-gray-700 dark:text-gray-300">
                                                    Funcionou muito bem para mim! Boa aceitação por parte dos pacientes. Me ajudou muito a organização financeira da Aura. Estou muito animada para continuar usando. Com certeza me trará benefícios na parte administrativa dos meus atendimentos.
                                                    <br><br>
                                                    Outra coisa que eu gostei muito foi o modo em que a Aura, como um todo, me tratou. Sempre muito atenciosos e disponíveis.
                                                </p>
                                            </blockquote>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <Link :href="route('register')" class="flex mx-auto mt-24 bg-aura_blue-main text-white px-4 py-2 text-lg w-fit rounded-2xl shadow-xl hover:bg-aura_blue-dark transition duration-300 justify-center">
                            <span>Ainda quer ficar de fora?</span>
                        </Link>
                    </div>
                </div>
            </section>
        </main>

        <!-- Footer -->
        <footer>
            <div class="border-t border-gray-300 dark:border-gray-600 max-w-6xl mx-auto space-y-16 px-6 py-8 text-gray-600 2xl:px-0">
                <div class="flex flex-wrap items-center justify-between gap-4">
                    <Link :href="route('landing-page')">
                        <ApplicationLogo class="w-10 h-10" />
                    </Link>
                    <a href="https://instagram.com/aurapsi.com.br" target="_blank" class="text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-600 transition duration-300">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.0" stroke="currentColor" class="w-6 h-6">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 2.25h9a5.25 5.25 0 015.25 5.25v9a5.25 5.25 0 01-5.25 5.25h-9A5.25 5.25 0 012.25 16.5v-9A5.25 5.25 0 017.5 2.25z"/>
                            <path stroke-linecap="round" stroke-linejoin="round" d="M16.125 7.875h.008v.008h-.008v-.008zM12 8.625a3.375 3.375 0 100 6.75 3.375 3.375 0 000-6.75z"/>
                        </svg>
                    </a>
                </div>
                <div class="flex items-center justify-center">
                    <span>&copy; Aura - Todos os direitos reservados.</span>
                    <!-- <a href="#" class="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-500">Licence</a> -->
                </div>
            </div>
        </footer>
    </body>
</template>
