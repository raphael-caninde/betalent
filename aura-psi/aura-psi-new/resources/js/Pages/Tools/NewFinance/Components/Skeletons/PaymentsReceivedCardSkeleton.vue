<template>
    <div class="w-full space-y-6 animate-pulse">
        <!-- Header skeleton -->
        <div class="flex items-center justify-between">
            <div class="h-5 bg-gray-300 dark:bg-gray-600 rounded w-24"></div>
            <div class="h-4 bg-gray-300 dark:bg-gray-600 rounded w-24"></div>
        </div>

        <!-- List skeleton -->
        <div class="w-full space-y-2">
            <div v-for="n in 4" :key="n"
                class="bg-white dark:bg-dark-eval-1 p-4 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
                <div class="flex items-center justify-between gap-3">
                    <!-- Esquerda: avatar + nome + infos skeleton -->
                    <div class="min-w-0">
                        <div class="flex items-center gap-3">
                            <div class="size-10 rounded-lg bg-gray-300 dark:bg-gray-600"></div>
                            <div class="flex flex-col gap-2 min-w-0">
                                <div class="h-4 bg-gray-300 dark:bg-gray-600 rounded w-28"></div>
                                <div class="h-3 bg-gray-300 dark:bg-gray-600 rounded w-32"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Direita: valor skeleton -->
                    <div class="flex items-center gap-2 shrink-0">
                        <div class="h-4 bg-gray-300 dark:bg-gray-600 rounded w-16"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>