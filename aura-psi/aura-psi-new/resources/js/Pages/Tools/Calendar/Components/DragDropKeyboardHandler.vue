<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

// Props
const props = defineProps({
    events: Array,
})
const emit = defineEmits(['move-event'])

// Acessibilidade (leitor de tela)
const srMessage = ref('')
const isMoving = ref(false)
const movingEventId = ref(null)

// Handler global do teclado
function handleKeyDown(e) {
    const el = document.activeElement
    if (!el?.classList.contains('draggable-event')) return

    const eventId = el.dataset.eventId

    // Ativa modo de movimentação
    if ((e.key === 'Enter' || e.key === ' ') && !isMoving.value) {
        isMoving.value = true
        movingEventId.value = eventId
        srMessage.value = 'Evento selecionado para mover. Use as setas para mudar o dia e Enter para soltar.'
        e.preventDefault()
    }
    // Confirma movimentação
    else if ((e.key === 'Enter' || e.key === ' ') && isMoving.value && movingEventId.value === eventId) {
        finishMove()
        e.preventDefault()
    }
    // Cancela movimentação
    else if (e.key === 'Escape' && isMoving.value) {
        cancelMove()
        e.preventDefault()
    }
    // Move evento com setas
    else if (isMoving.value && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        moveEventByKey(e.key, eventId)
        e.preventDefault()
    }
}

function moveEventByKey(key, eventId) {
    const event = props.events.find(e => e.id === eventId)
    if (!event) return

    const date = new Date(event.date)
    switch (key) {
        case 'ArrowLeft': date.setDate(date.getDate() - 1); break
        case 'ArrowRight': date.setDate(date.getDate() + 1); break
        case 'ArrowUp': date.setDate(date.getDate() - 7); break
        case 'ArrowDown': date.setDate(date.getDate() + 7); break
    }
    const newDate = date.toISOString().split('T')[0]
    emit('move-event', { eventId, newDate, oldDate: event.date })

    const formatted = date.toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    })
    srMessage.value = `Evento movido para ${formatted}. Pressione Enter para soltar ou Escape para cancelar.`
}

function finishMove() {
    isMoving.value = false
    movingEventId.value = null
    srMessage.value = 'Evento movido com sucesso!'
}

function cancelMove() {
    isMoving.value = false
    movingEventId.value = null
    srMessage.value = 'Movimentação cancelada.'
}

// Attach/detach listener global
onMounted(() => document.addEventListener('keydown', handleKeyDown))
onUnmounted(() => document.removeEventListener('keydown', handleKeyDown))
</script>

<template>
    <!-- Mensagem de acessibilidade para leitores de tela -->
    <div class="sr-only" aria-live="polite" aria-atomic="true">
        {{ srMessage }}
    </div>
</template>