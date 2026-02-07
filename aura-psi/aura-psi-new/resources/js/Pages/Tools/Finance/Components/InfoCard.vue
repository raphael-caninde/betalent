<script setup>

const props = defineProps({
    title:{
        type: String,
        default: 'Titulo'
    },
    type:{
        type: String,
        default: 'total'
    },
    color: {
        type: String,
        default: 'bg-aura_blue-main dark:bg-indigo-700'
    },
    icon: {
        type: String,
        default: 'icone'
    },
    amount: {
        type: String,
        default: 0
    },
    visible: Boolean,
    money: {
        type: Boolean,
        default: true
    },
})
</script>

<template>
    <div class="p-2 px-3 overflow-hidden rounded-2xl shadow-md justify-between items-center" :class="props.color">
        <div class="flex items-center justify-center space-x-3 rounded-md break-all">
            <svg v-if="props.type === 'total' && props.money === true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="text-white size-8 sm:size-10">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>

            <svg v-else-if="props.type === 'paid' && props.money === true " xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="text-white size-8 sm:size-10">
                <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>

            <svg v-else-if="money" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="text-white size-8 sm:size-10">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>

            <div>
                <span class="text-xs sm:text-sm font-bold uppercase text-white">{{ props.title }}</span>
                <div class="flex items-center space-x-2 justify-center break-all">
                    <div class="text-sm font-bold uppercase text-white">
                        <span v-if="props.visible">{{ props.amount }}</span>
                        <span v-else>R$ ***.**</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>

</style>
