<script setup>
import Button from "@/Components/Button.vue";
</script>

<template>
    <div class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1">
        <p class="text-gray-600 dark:text-gray-400 text-center gap-3">
            Você ainda não tem pacientes cadastrados...
        </p>

        <div class="pb-1">
            <Button :href="route('patients.index')" variant="primary" class="items-center gap-2 max-w-xs">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
                </svg>

                <span>Novo Paciente</span>
            </Button>
        </div>
    </div>
</template>
