<script setup>
import InputError from '@/Components/FormComponentes/InputError.vue'
import Label from '@/Components/FormComponentes/Label.vue'
import Button from '@/Components/Button.vue'
import Input from '@/Components/FormComponentes/Input.vue'
import { Money3Component } from 'v-money3'
import {
    Link,
    useForm,
    usePage
} from '@inertiajs/vue3'
import { phoneMasks } from '@/utils/phoneUtils'

const props = defineProps({
    mustVerifyEmail: Boolean,
    status: String,
})

const user = usePage().props.auth.user

const form = useForm({
    name: user.name,
    email: user.email,
    value: user.value,
    phone: user.phone,
    open_hour: user.open_hour,
    close_hour: user.close_hour,
    calendar_theme: user.calendar_theme,
    show_digits_values: user.show_digits_values
})

const config = {
    masked: false,
    prefix: '',
    suffix: '',
    thousands: ',',
    decimal: '.',
    precision: 2,
    disableNegative: false,
    disabled: false,
    min: null,
    max: null,
    allowBlank: false,
    minimumNumberOfCharacters: 0,
    shouldRound: true,
    focusOnRight: false,
}

</script>

<template>
<section>
    <header>
        <h2 class="text-lg font-medium text-gray-900 dark:text-gray-100">
            Informações do Perfil
        </h2>

        <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Atualize as informações do perfil e o endereço de email da sua conta.
        </p>
    </header>

    <form @submit.prevent="form.patch(route('profile.update'))" class="mt-6 space-y-4">

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
                <Label for="name" value="Nome" />

                <Input id="name" type="text" class="block w-full" v-model="form.name" required autofocus autocomplete="name" />

                <InputError :message="form.errors.name" />
            </div>

            <div class="space-y-1">
                <Label for="email" value="Email" />

                <Input id="email" type="email" class="block w-full" v-model="form.email" required autocomplete="email" />

                <InputError :message="form.errors.email" />
            </div>
            <div class="space-y-1">
                <Label for="value" value="Valor" />

                <money3 v-model="form.value" v-bind="config" class="
                    w-full py-2.5 border-gray-300 rounded-md text-sm
                    focus:border-gray-300 focus:ring focus:ring-indigo-500 focus:ring-offset-1 focus:ring-offset-white
                    dark:border-gray-600 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-offset-dark-eval-1
                ">
                </money3>

                <InputError :message="form.errors.value" />
            </div>
            <div class="space-y-1">
                <Label for="phone" value="Telefone" />

                <Input 
                    id="phone" 
                    type="text" 
                    class="mt-1 block w-full" 
                    v-model="form.phone"
                    v-mask="phoneMasks.BR"
                    :placeholder="phoneMasks.BR"
                    required
                    autocomplete="phone"
                />

                <InputError :message="form.errors.phone" />
            </div>
        </div>

        <div class="mt-5">
            <label class="inline-flex items-center cursor-pointer">
                <input v-model="form.show_digits_values" type="checkbox" :checked="form.show_digits_values" class="sr-only peer">
                <div class="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                <span class="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">Exibir valores no financeiro?</span>
            </label>

        </div>

        <div v-if="props.mustVerifyEmail && user.email_verified_at === null">
            <p class="text-sm mt-2 text-gray-800 dark:text-gray-200">
                Seu endereço de email não foi verificado.
                <Link :href="route('verification.send')" method="post" as="button" class="underline text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800">
                Clique aqui para reenviar o email de verificação.
                </Link>
            </p>

            <div v-show="props.status === 'verification-link-sent'" class="mt-2 font-medium text-sm text-green-600 dark:text-green-400">
                Um novo link de verificação foi enviado para o seu endereço de email.
            </div>
        </div>

        <div class="flex flex-row justify-end items-center gap-4">
            <Transition enter-from-class="opacity-0" leave-to-class="opacity-0" class="transition ease-in-out">
                <p v-if="form.recentlySuccessful" class="text-sm text-green-600 dark:text-green-400">
                    Salvei ;)
                </p>
            </Transition>

            <Button :disabled="form.processing">Salvar</Button>
        </div>
    </form>

    <!-- <div>
        <div class="space-y-5 p-5 overflow-hidden bg-white rounded-2xl shadow-md dark:bg-dark-eval-1">
            <h3 class="mb-5 text-lg font-medium text-gray-900 dark:text-white">Escolha:</h3>
            <p class="text-base text-gray-600 dark:text-gray-400">
                Qual modelo de calendario de visualização semanal você prefere?
            </p>

            <ul class="grid w-full gap-6 md:grid-cols-2">
                <li>
                    <input v-model="form.calendar_theme" type="radio" id="model_a" name="calendarTheme" value="model_a" class="hidden peer" required />
                    <label for="model_a" class="inline-flex items-center justify-between w-full p-5 text-gray-500 bg-white border border-gray-200 rounded-lg cursor-pointer dark:hover:text-gray-300 dark:border-gray-700 dark:peer-checked:text-blue-500 peer-checked:border-blue-600 peer-checked:text-blue-600 hover:text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:bg-dark-eval-1 dark:hover:bg-dark-eval-2">
                        <div class="block">
                            <img src="/images/model_a.jpg" alt="">
                        </div>
                        <svg class="w-5 h-5 ms-3 rtl:rotate-180" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 10">
                            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M1 5h12m0 0L9 1m4 4L9 9"/>
                        </svg>
                    </label>
                </li>
                <li>
                    <input v-model="form.calendar_theme" type="radio" id="model_b" name="calendarTheme" value="model_b" class="hidden peer">
                    <label for="model_b" class="inline-flex items-center justify-between w-full p-5 text-gray-500 bg-white border border-gray-200 rounded-lg cursor-pointer dark:hover:text-gray-300 dark:border-gray-700 dark:peer-checked:text-blue-500 peer-checked:border-blue-600 peer-checked:text-blue-600 hover:text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:bg-dark-eval-1 dark:hover:bg-dark-eval-2">
                        <div class="block">
                            <img src="/images/model_b.jpg" alt="">
                        </div>
                        <svg class="w-5 h-5 ms-3 rtl:rotate-180" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 10">
                            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M1 5h12m0 0L9 1m4 4L9 9"/>
                        </svg>
                    </label>
                </li>
            </ul>
        </div>
    </div> -->
</section>
</template>
