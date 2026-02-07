<script setup>
import { ref } from 'vue';
import QrcodeVue from 'qrcode.vue';

const value = ref('qrcode')
const level = ref('M')
const renderAs = ref('svg')
const background = ref('#ffffff')
const foreground = ref('#000000')
const margin = ref(0)

const imageSettings = ref({
    src: "https://aurapsi.com.br/images/logo/logo-aura-quadrado-circular.png",
    width: 30,
    height: 30,
    // x: 10,
    // y: 10,
    excavate: true,
})

const gradient = ref(false)
const gradientType = ref('linear')
const gradientStartColor = ref('#000000')
const gradientEndColor = ref('#38bdf8')
</script>

<template>
    <qrcode-vue
        :value="value"
        :level="level"
        :render-as="renderAs"
        :background="background"
        :foreground='foreground'
        :gradient="gradient"
        :gradient-type="gradientType"
        :gradient-start-color="gradientStartColor"
        :gradient-end-color="gradientEndColor"
        :image-settings='imageSettings'
    />
</template>
