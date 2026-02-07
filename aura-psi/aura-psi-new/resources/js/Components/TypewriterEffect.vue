<script setup>
import { ref, onMounted, watch, nextTick } from 'vue';

const emit = defineEmits(['textReady']);

const props = defineProps({
    text: {
        type: String,
        required: true
    },
    speed: {
        type: Number,
        default: 1 // Quanto maior, mais rápido
    }
});

const displayText = ref('');
const isTyping = ref(false);
const isTextReady = ref(false);
const containerRef = ref(null);

const typeText = async () => {
    isTyping.value = true;
    displayText.value = '';
    isTextReady.value = false;
    
    const words = props.text.split(' ');
    
    for (let word of words) {
        displayText.value += word + ' ';
        await nextTick(); // Aguarda a atualização do DOM
        await new Promise(resolve => setTimeout(resolve, (Math.random() * (30 - 10) + 10) / props.speed));
        scrollToBottom();
    }
    
    isTyping.value = false;
    isTextReady.value = true;
    emit('textReady');
};

const scrollToBottom = () => {
    if (containerRef.value) {
        window.scrollTo({
            top: containerRef.value.getBoundingClientRect().bottom + window.scrollY + 30,
            behavior: "smooth"
        });
    }
};

onMounted(() => {
    typeText();
});

watch(() => props.text, () => {
    typeText();
});
</script>

<template>
    <div ref="containerRef">
        <div v-html="displayText" class="space-y-2"></div>
        <span v-if="isTyping" class="typing-cursor">|</span>
    </div>
</template>

<style scoped>
.typing-cursor {
    display: inline-block;
    width: 2px;
    animation: blink 1s step-end infinite;
}

@keyframes blink {
    from, to { opacity: 1; }
    50% { opacity: 0; }
}
</style>