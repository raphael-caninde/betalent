<script setup>

const props = defineProps({
    data: Object
})

</script>

<template>
    
    <div class="card">
        <div class="card-body">
            <h5 class="card-title">{{ data.title }}</h5>
            <p class="card-text">{{ data.body }}</p>
        </div>
    </div>

</template>