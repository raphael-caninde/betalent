<template>
 
    {{ formattedDate }}

</template>

<script setup>
import { ref, computed } from 'vue';

// Definição das props
const props = defineProps({
  date: {
    type: [String, Date,  null],
    required: true
  }
});

// Função para formatar a data
function formatDate(date) {
  let day, month, year;

  if (typeof date === 'string') {
    // Se a data for uma string no formato "YYYY-MM-DD"
    [year, month, day] = date.split('-');
  } else if (date instanceof Date) {
    // Se a data for um objeto Date
    day = date.getDate().toString().padStart(2, '0');
    month = (date.getMonth() + 1).toString().padStart(2, '0'); // Meses são baseados em 0
    year = date.getFullYear();
  } else {
    return ''; // Caso a data não seja uma string nem um Date
  }

  return `${day}/${month}/${year}`;
}

// Computed property para a data formatada
const formattedDate = computed(() => formatDate(props.date));
</script>
