
<script setup>
import { ref, watch } from 'vue';
import { format, parseISO, addDays, addWeeks } from 'date-fns';

// Props para receber a data, número de semanas e desconto de dias
const props = defineProps({
  date: {
    type: String,
    default: ''
  },
   hour: {
    type: String,
    default: ''
  },
  weeklys: {
    type: Number,
    default: 0
  },
  discountDay: {
    type: String,
    default: 'same_day',
    validator: value => ['same_day', 'one_day_before', 'two_day_before', 'three_day_before'].includes(value)
  }
});

// Referências reativas para as datas e cálculos
const dates = ref([]);

// Função para calcular os dias a serem descontados
const getDiscountDays = (discountType) => {
  switch (discountType) {
    case 'one_day_before': return 1;
    case 'two_day_before': return 2;
    case 'three_day_before': return 3;
    default: return 0;
  }
};

// Função para calcular as datas das semanas subsequentes
const getDatesFromWeek = (startDate, numberOfWeeks, discountDay) => {
  const dates = [];
  const baseDate = parseISO(startDate); // Use parseISO para garantir que a data seja interpretada corretamente
  const discountDays = getDiscountDays(discountDay); // Obtém o número de dias a serem descontados
  const oneWeek = 7; // Número de dias em uma semana

  for (let i = 0; i < numberOfWeeks; i++) {
    // Calcula a data para a semana i, mas garante que esteja uma semana à frente da data base
    let weekStartDate = addWeeks(baseDate, i + 1); // Adiciona uma semana antes do desconto
    weekStartDate = addDays(weekStartDate, -discountDays); // Desconta os dias configurados
    // Formata a data para o formato desejado
    dates.push(format(weekStartDate, 'dd/MM/yyyy'));
  }

  return dates;
};

// Função para calcular as datas com base nas props
const calculateDates = () => {
  if (props.date && props.weeklys > 0) {
    dates.value = getDatesFromWeek(props.date, props.weeklys, props.discountDay);
  } else {
    dates.value = [];
  }
};

// Observa mudanças nas props para recalcular as datas automaticamente
watch(() => [props.date, props.weeklys, props.discountDay], calculateDates, { immediate: true });

</script>

<template>
  <div>
    <ul v-if="dates.length">
      <li v-for="(date, index) in dates" :key="index">{{ date }} ás {{hour}}</li>
    </ul>
    <p v-if="dates.length === 0">Nenhuma data disponível. Insira uma data e número de semanas para calcular.</p>
  </div>
</template>
