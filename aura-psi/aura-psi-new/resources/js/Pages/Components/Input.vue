<script setup>

// Definir as props para customização dos atributos
const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    },
    label: {
        type: String,
        default: 'Input'
    },
    id: {
        type: String,
        default: 'input-id'
    },
    type: {
        type: String,
        default: 'text'
    },
    placeholder: {
        type: String,
        default: ''
    },
    inputClass: {
        type: String,
        default: 'bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
    },
    required: {
        type: Boolean,
        default: false
    }
})

// Emitir evento para o v-model
const emit = defineEmits(['update:modelValue'])

const updateValue = (event) => {
    emit('update:modelValue', event.target.value)
}
</script>

<template>
    <div>
        <label :for="id" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">{{ label }}</label>
        <input
            :value="modelValue"
            @input="updateValue"
            :type="type"
            :id="id"
            :class="inputClass"
            :placeholder="placeholder"
            :required="required"
        />
    </div>
</template>
