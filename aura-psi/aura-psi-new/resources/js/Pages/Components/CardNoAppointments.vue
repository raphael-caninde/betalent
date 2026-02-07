<script setup>
import Button from '@/Components/Button.vue';
import {
    PlusCircleIcon,
} from "@heroicons/vue/outline";
</script> 

<template>
    <div class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1">
        <p class="text-gray-600 dark:text-gray-400 text-center gap-3">
            Você ainda não criou uma sessão...
        </p>

        <div class="pb-1">
            <Button :href="route('sessions.create')" variant="primary" class="items-center gap-2 max-w-xs">
                <PlusCircleIcon class="size-6" />
                <span>Criar sessão</span>
            </Button>
        </div>
    </div>
</template>