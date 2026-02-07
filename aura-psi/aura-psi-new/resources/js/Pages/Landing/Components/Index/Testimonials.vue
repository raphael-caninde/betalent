<script setup>
import { Link } from '@inertiajs/vue3';

const assetUrl = window.location.origin;
</script>

<template>
    <section class="bg-gray-100 dark:bg-dark-eval-0 my-24">
        <div class="max-w-7xl mx-auto px-6">
            <div class="mx-auto max-w-6xl text-gray-500">
                <div class="text-center">
                    <h2 class="text-3xl text-gray-950 dark:text-white font-semibold">A <span class="text-indigo-600">Aura</span> é amada pela comunidade</h2>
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
                <Link :href="route('register')" class="flex mx-auto mt-24 bg-aura_blue-main text-white px-6 py-4 text-lg w-fit rounded-full shadow-xl hover:bg-aura_blue-dark transition duration-300 justify-center">
                    Ainda quer ficar de fora?
                </Link>
            </div>
        </div>
    </section>
</template>