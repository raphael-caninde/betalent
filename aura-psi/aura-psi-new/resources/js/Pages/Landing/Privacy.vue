<script setup>
import LandingPage from '@/Layouts/LandingPage.vue';
</script>

<template>
    <LandingPage title="Privacidade">
        <div class="min-h-screen pt-20">
            <div class="max-w-3xl mx-auto px-4">
                <div class="container my-5">
                    <h1 class="text-3xl font-bold mb-6">Política de Privacidade - Aura</h1>

                    <section class="mb-6">
                        <h2 class="text-2xl font-semibold mb-3">1. Introdução</h2>
                        <p class="mb-3">A Aura respeita sua privacidade e está comprometida em proteger seus dados pessoais. Esta Política de Privacidade explica como coletamos, usamos, armazenamos e protegemos as informações fornecidas pelos usuários que acessam nossos serviços.</p>
                        <p>Ao utilizar a Aura, você concorda com a coleta e uso de informações de acordo com esta política.</p>
                    </section>

                    <section class="mb-6">
                        <h2 class="text-2xl font-semibold mb-3">2. Informações que Coletamos</h2>
                        <p class="mb-3">Podemos coletar e processar os seguintes tipos de dados:</p>
                        <ul class="list-disc pl-6 mb-3">
                            <li class="mb-2">
                                <strong>Informações de Conta do Google:</strong> Quando você se conecta através do Google, coletamos seu nome, endereço de e-mail, foto de perfil e outras informações básicas necessárias para autenticação e criação de sua conta.
                            </li>
                            <li>
                                <strong>Informações de Uso:</strong> Detalhes sobre como você utiliza nossa plataforma, incluindo interações, preferências e dados relacionados às funcionalidades utilizadas.
                            </li>
                        </ul>
                    </section>

                    <section class="mb-6">
                        <h2 class="text-2xl font-semibold mb-3">3. Como Utilizamos suas Informações</h2>
                        <p class="mb-3">Utilizamos suas informações para:</p>
                        <ul class="list-disc pl-6 mb-3">
                            <li>Autenticar seu acesso ao sistema.</li>
                            <li>Melhorar nossos serviços e personalizar sua experiência.</li>
                            <li>Gerenciar sua conta e oferecer suporte técnico.</li>
                            <li>Cumprir obrigações legais e regulatórias.</li>
                        </ul>
                        <p>Não utilizamos suas informações para fins de marketing sem seu consentimento explícito.</p>
                    </section>

                    <section class="mb-6">
                        <h2 class="text-2xl font-semibold mb-3">4. Compartilhamento de Dados</h2>
                        <p class="mb-3">Não vendemos, alugamos ou compartilhamos suas informações pessoais com terceiros, exceto:</p>
                        <ul class="list-disc pl-6">
                            <li>Para cumprimento de obrigações legais.</li>
                            <li>Para prestação de serviços de infraestrutura ou suporte técnico, sob contratos que protegem seus dados.</li>
                        </ul>
                    </section>

                    <section class="mb-6">
                        <h2 class="text-2xl font-semibold mb-3">5. Armazenamento e Segurança dos Dados</h2>
                        <p class="mb-3">Adotamos medidas de segurança adequadas para proteger suas informações contra acesso, alteração, divulgação ou destruição não autorizada.</p>
                        <p>Suas informações são armazenadas em servidores seguros e acessíveis apenas por pessoas autorizadas.</p>
                    </section>

                    <section class="mb-6">
                        <h2 class="text-2xl font-semibold mb-3">6. Seus Direitos</h2>
                        <p class="mb-3">Você tem o direito de:</p>
                        <ul class="list-disc pl-6 mb-3">
                            <li>Acessar, corrigir ou excluir seus dados pessoais.</li>
                            <li>Revogar o consentimento para o uso de suas informações a qualquer momento.</li>
                            <li>Solicitar a exclusão da sua conta e informações associadas.</li>
                        </ul>
                        <p>Para exercer esses direitos, entre em contato através do e-mail: <a href="mailto:contato@aurapsi.com.br" class="text-indigo-600 hover:text-indigo-700 hover:underline" target="_blank">contato@aurapsi.com.br</a>.</p>
                    </section>

                    <section class="mb-6">
                        <h2 class="text-2xl font-semibold mb-3">7. Uso de APIs do Google</h2>
                        <p class="mb-3">Nosso aplicativo utiliza APIs do Google para facilitar a autenticação e o gerenciamento de contas.</p>
                        <p>O uso e a transferência de informações recebidas das APIs do Google para qualquer outro aplicativo seguirão a Política de Dados do Usuário dos Serviços de API do Google, incluindo os requisitos de Uso Limitado.</p>
                    </section>

                    <section class="mb-6">
                        <h2 class="text-2xl font-semibold mb-3">8. Alterações a Esta Política</h2>
                        <p class="mb-3">Podemos atualizar esta Política de Privacidade periodicamente.</p>
                        <p class="mb-3">Quaisquer alterações serão publicadas nesta página, com a data de atualização revisada.</p>
                        <p>Recomendamos que você revise esta Política regularmente para se manter informado sobre como estamos protegendo suas informações.</p>
                    </section>

                    <section class="mb-6">
                        <h2 class="text-2xl font-semibold mb-3">9. Contato</h2>
                        <p class="mb-3">Em caso de dúvidas sobre esta Política de Privacidade, entre em contato conosco:</p>
                        <address class="not-italic">
                            <p>Aura Tecnologia Ltda.</p>
                            <p>E-mail: <a href="mailto:contato@aurapsi.com.br" class="text-indigo-600 hover:text-indigo-700 hover:underline" target="_blank">contato@aurapsi.com.br</a></p>
                            <p>Endereço: <a href="https://instagram.com/aurapsi.com.br" class="text-indigo-600 hover:text-indigo-700 hover:underline" target="_blank">https://instagram.com/aurapsi.com.br</a></p>
                        </address>
                    </section>

                    <p class="mt-8 text-sm text-gray-600">Última atualização: {{ new Date().toLocaleDateString('pt-BR') }}</p>
                </div>
            </div>
        </div>
    </LandingPage>
</template>