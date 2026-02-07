<script setup>
import Button from "@/Components/Button.vue";
import ButtonAura from "@/Pages/Components/ButtonAura.vue";
import { CalendarIcon } from "@heroicons/vue/outline";
</script>

<template>
    <div class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1">
        <p class="text-gray-600 dark:text-gray-400 text-center gap-3">
            Você ainda não tem sessões vinculadas à essa ferramenta...
        </p>

        <!-- <ButtonAura class="pb-1" :route="route('sessions.create')" text="Criar Sessão"></ButtonAura> -->
        <Button :href="route('sessions.create')" variant="primary" class="items-center gap-2 max-w-xs" v-slot="{ iconSizeClasses }">
            <CalendarIcon aria-hidden="true" :class="iconSizeClasses" />
            <span>Nova Sessão</span>
        </Button>
    </div>
</template>
