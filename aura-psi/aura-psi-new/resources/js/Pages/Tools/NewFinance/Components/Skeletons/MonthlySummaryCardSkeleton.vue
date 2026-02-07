<template>
    <div class="bg-white dark:bg-dark-eval-1 p-6 rounded-2xl shadow-md space-y-6 animate-pulse">
        <header class="flex items-center justify-between">
            <div class="h-5 bg-gray-300 dark:bg-gray-600 rounded w-32"></div>
        </header>

        <!-- Barra segmentada skeleton -->
        <div class="space-y-2">
            <div class="flex justify-between">
                <div class="h-4 bg-gray-300 dark:bg-gray-600 rounded w-8"></div>
                <div class="h-4 bg-gray-300 dark:bg-gray-600 rounded w-20"></div>
            </div>
            <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                <div class="bg-gray-300 dark:bg-gray-600 h-2.5 w-3/5"></div>
            </div>
        </div>

        <!-- Rodapé skeleton -->
        <div class="w-full flex items-center justify-between mt-4">
            <div class="space-y-1">
                <div class="h-4 bg-gray-300 dark:bg-gray-600 rounded w-16"></div>
                <div class="h-6 bg-gray-300 dark:bg-gray-600 rounded w-20"></div>
            </div>
            <div class="space-y-1">
                <div class="h-4 bg-gray-300 dark:bg-gray-600 rounded w-12"></div>
                <div class="h-6 bg-gray-300 dark:bg-gray-600 rounded w-20"></div>
            </div>
        </div>
    </div>
</template>