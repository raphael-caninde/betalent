<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue'
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm.vue'
import UpdatePasswordForm from './Partials/UpdatePasswordForm.vue'
import DeleteUserForm from './Partials/DeleteUserForm.vue'

defineProps({
    mustVerifyEmail: Boolean,
    status: String,
})
</script>

<template>
    <AuthenticatedLayout title="Perfil">
        <template #header>
            <h2 class="max-w-3xl mx-auto font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">
                Perfil
            </h2>
        </template>

        <div class="space-y-6 max-w-3xl mx-auto">
            <div class="p-5 bg-white dark:bg-dark-eval-1 shadow-md rounded-2xl">
                <UpdateProfileInformationForm
                    :must-verify-email="mustVerifyEmail"
                    :status="status"
                />
            </div>

            <div class="p-5 bg-white dark:bg-dark-eval-1 shadow-md rounded-2xl">
                <UpdatePasswordForm />
            </div>

            <div class="p-5 bg-white dark:bg-dark-eval-1 shadow-md sm:rounded-2xl">
                <DeleteUserForm />
            </div>
        </div>
    </AuthenticatedLayout>
</template>
