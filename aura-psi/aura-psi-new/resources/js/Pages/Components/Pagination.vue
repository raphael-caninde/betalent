<script setup>
import { Link } from '@inertiajs/vue3'

const props = defineProps({
    data: Object
})

// function cleanLinks() {
//     const cleanLinks = [...props.data.links];
//     cleanLinks.shift();
//     cleanLinks.pop();
//     return cleanLinks;
// }
</script>

<template>
    <nav aria-label="Page navigation example" class="mt-5 mb-4 flex items-center justify-center sm:px-0">
        <div class="w-full grid grid-cols-3">
            <div class="w-full flex flex-col items-start">
                <Link v-if="props.data.prev_page_url" :href="props.data.prev_page_url"
                class="py-2 px-3 leading-tight text-white bg-indigo-500 rounded-lg shadow-md hover:bg-aura_blue-dark transition duration-300">
                    Anterior
                </Link>
            </div>
            <div class="flex items-center mx-auto">
                <p class="leading-tight text-gray-500">Página {{ props.data.current_page }} de {{ props.data.last_page }}</p>
            </div>
            <!-- <div class="">
                <div class="flex inline-flex items-center" v-for="link in cleanLinks()" :key="link.id">
                    <Link :href="link.url"
                    class="py-2 px-6 text-lg leading-tight text-gray-500 rounded-md hover:bg-aura_blue-dark hover:text-gray-700 dark:text-gray-400 dark:hover:text-indigo-700 transition duration-300"
                    :class="{'text-indigo-500 dark:text-indigo-500': link.active}">
                        {{ link.label }}
                    </Link>
                </div>
            </div> -->
            <div class="w-full flex flex-col items-end">
                <Link v-if="props.data.next_page_url" :href="props.data.next_page_url"
                class="py-2 px-3 leading-tight text-white bg-indigo-500 rounded-lg shadow-md hover:bg-aura_blue-dark transition duration-300">
                    Próximo
                </Link>
            </div>
        </div>
    </nav>
</template>

<style scoped>

</style>
