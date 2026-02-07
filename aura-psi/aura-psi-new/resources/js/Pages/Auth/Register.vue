<script setup>
import { Link, useForm } from '@inertiajs/vue3'
import {
    UserIcon,
    MailIcon,
    LockClosedIcon,
    UserAddIcon,
    PhoneIcon
} from '@heroicons/vue/outline'
import GuestLayout from '@/Layouts/Guest.vue'
import InputIconWrapper from '@/Components/FormComponentes/InputIconWrapper.vue'
import Input from '@/Components/FormComponentes/Input.vue'
import Label from '@/Components/FormComponentes/Label.vue'
import ValidationErrors from '@/Components/ValidationErrors.vue'
import Button from '@/Components/Button.vue'
import { phoneMasks } from '@/utils/phoneUtils'

const form = useForm({
    name: '',
    phone: null,
    email: '',
    // crp: '',
    password: '',
    password_confirmation: '',
    terms: false,
});

const submit = () => {
    form.post(route('register'), {
        onFinish: () => form.reset('password', 'password_confirmation'),
    })
}
</script>

<template>
<GuestLayout title="Registrar">
    <ValidationErrors class="mb-4" />

    <form @submit.prevent="submit">
        <div class="grid gap-6">

            <div class="space-y-2">
                <Label for="name" value="Nome" />
                <InputIconWrapper>
                    <template #icon>
                        <UserIcon aria-hidden="true" class="w-5 h-5 text-gray-500" />
                    </template>
                    <Input withIcon id="name" type="text" placeholder="Nome" class="block w-full" v-model="form.name" required autofocus autocomplete="name" />
                </InputIconWrapper>
            </div>

            <div class="space-y-2">
                <Label for="email" value="Email" />
                <InputIconWrapper>
                    <template #icon>
                        <MailIcon aria-hidden="true" class="w-5 h-5" />
                    </template>
                    <Input withIcon id="email" type="email" class="block w-full" placeholder="Email" v-model="form.email" required autocomplete="email" />
                </InputIconWrapper>
            </div>

            <div class="space-y-2">
                <Label for="phone" value="Telefone" />
                <InputIconWrapper>
                    <template #icon>
                        <PhoneIcon aria-hidden="true" class="w-5 h-5" />
                    </template>
                    <Input 
                        withIcon 
                        id="phone" 
                        type="tel" 
                        class="block w-full" 
                        placeholder="Telefone" 
                        v-model="form.phone" 
                        v-mask="phoneMasks.BR"  
                        autocomplete="tel" 
                        required 
                />
                </InputIconWrapper>
            </div>

            <!-- <div class="space-y-2">
                <Label for="crp" value="Qual o seu número do CRP?" />
                <InputIconWrapper>
                    <template #icon>
                        <IdentificationIcon aria-hidden="true" class="w-5 h-5 dark:text-gray-400" />
                    </template>
                    <Input 
                        withIcon 
                        v-model="form.crp" 
                        id="crp" 
                        type="text" 
                        placeholder="Digite apenas os números do seu CRP" 
                        class="block w-full" 
                        required 
                        v-mask="'##/#####'"    
                    />
                </InputIconWrapper>

                <InputError :message="form.errors.crp" />
            </div> -->

            <div class="space-y-2">
                <Label for="password" value="Senha" />
                <InputIconWrapper>
                    <template #icon>
                        <LockClosedIcon aria-hidden="true" class="w-5 h-5" />
                    </template>
                    <Input withIcon id="password" type="password" class="block w-full" placeholder="Senha" v-model="form.password" required autocomplete="new-password" />
                </InputIconWrapper>
            </div>

            <div class="space-y-2">
                <Label for="password_confirmation" value="Confirmar Senha" />
                <InputIconWrapper>
                    <template #icon>
                        <LockClosedIcon aria-hidden="true" class="w-5 h-5" />
                    </template>
                    <Input withIcon id="password_confirmation" type="password" class="block w-full" placeholder="Confirmar Senha" v-model="form.password_confirmation" required autocomplete="new-password" />
                </InputIconWrapper>
            </div>

            <div>
                <Button class="justify-center gap-2 w-full" :disabled="form.processing" v-slot="{ iconSizeClasses }">
                    <UserAddIcon aria-hidden="true" :class="iconSizeClasses" />
                    <span>Registrar</span>
                </Button>
            </div>

            <p class="text-sm text-gray-600 dark:text-gray-400">
                Já tem uma conta?
                <Link :href="route('login')" class="text-blue-500 hover:underline">
                Entrar
                </Link>
            </p>
        </div>

    </form>
</GuestLayout>
</template>
