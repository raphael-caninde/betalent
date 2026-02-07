<script setup>
import { Mentionable } from "vue-mention";
import "floating-vue/dist/style.css";
import {
  ArrowLeftIcon
} from "@heroicons/vue/outline";

defineProps({
    time: String,
    updatedMessage: Boolean,
    message: String,
    notification: Object
})
</script>

<template>
    <div :class="[
        'relative bg-white dark:bg-black w-72 h-[600px] rounded-[45px] border-4 border-zinc-900 dark:border-gray-400',
        updatedMessage ? 'animate-pulse' : '',
    ]">

        <!-- Dynamic Island -->
        <div class="absolute top-2 left-1/2 transform -translate-x-1/2 w-[90px] h-[22px] bg-zinc-900 rounded-full z-20"></div>

        <!-- hour -->
        <div class="text-xs absolute left-5 top-3 text-[#000] font-semibold dark:text-white">
            {{ time }}
        </div>

        <!-- Signal -->
        <div class="absolute flex items-center gap-1 justify-end top-2 right-3 transform w-[90px] h-[22px] rounded-full z-20 dark:text-white">
            <svg class="w-4 dark:text-white" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" fill="#000000">
                <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
                <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
                <g id="SVGRepo_iconCarrier">
                    <g id="Layer_2" data-name="Layer 2">
                        <g id="invisible_box" data-name="invisible box">
                            <rect width="48" height="48" fill="none"></rect>
                        </g>
                        <g id="Icons">
                            <g>
                                <rect x="33" y="4" width="10" height="40" rx="2"></rect>
                                <rect x="19" y="19" width="10" height="25" rx="2"></rect>
                                <rect x="5" y="33" width="10" height="11" rx="2"></rect>
                            </g>
                        </g>
                    </g>
                </g>
            </svg>
            <img class="w-4" src="/images/avisos/ios-wifi.svg" alt="" />
            <svg class="w-4 text-white dark:text-white" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
                <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
                <g id="SVGRepo_iconCarrier">
                    <path d="M24,0V24H0V0Z" fill="none"></path>
                    <path d="M20,10V8.33A1.34,1.34,0,0,0,18.67,7H12V17h6.67A1.34,1.34,0,0,0,20,15.67V14h2V10Z" fill-opacity="0.3"></path>
                    <path d="M12,7H3.34A1.34,1.34,0,0,0,2,8.33v7.33A1.34,1.34,0,0,0,3.33,17H12Z"></path>
                </g>
            </svg>
        </div>

        <!-- WhatsApp Header -->
        <div class="absolute mt-1 top-6 w-full flex items-center py-2 text-black rounded-t-[37px] dark:text-white">
            <div class="flex items-center gap-2">
                <div class="flex items-center space-x-1 mx-1">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                    </svg>
                    <span class="text-[#000] text-sm dark:text-white">162</span>
                </div>
                <div class="flex items-center gap-2">
                    <img class="w-6" src="/images/logo/logo-aura-circulo.png" alt="Logo Aura" title="Aura"/>
                    <span class="text-[#000] dark:text-white text-sm font-semibold">Aura</span>
                </div>
            </div>
        </div>

        <!-- Chat Messages -->
        <div class="absolute top-16 left-0 w-full h-[480px] overflow-hidden">
            <div class="flex justify-end mb-2 h-full">
                <div class="zap text-white p-2 h-full w-full">
                    <div class="p-6">
                        <div class="flex justify-center">
                            <span class="bg-white text-gray-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-sm dark:bg-blue-900 dark:text-blue-300">
                                Hoje
                            </span>
                        </div>
                    </div>

                    <div class="bg-white text-[#000] text-xs p-3 break-words" v-html="message" style="white-space: pre-line"></div>
                    <div v-show="notification.description === 'Confirmação de Sessão'">
                        <div class="bg-white border-t-2 border-gray-200 text-center text-emerald-600 p-3 text-xs flex items-center justify-center gap-1">
                            <svg class="size-4" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 32 32">
                                <path d="M28.88 30a1 1 0 0 1-.88-.5A15.19 15.19 0 0 0 15 22v6a1 1 0 0 1-.62.92a1 1 0 0 1-1.09-.21l-12-12a1 1 0 0 1 0-1.42l12-12a1 1 0 0 1 1.09-.21A1 1 0 0 1 15 4v6.11a17.19 17.19 0 0 1 15 17a16.34 16.34 0 0 1-.13 2a1 1 0 0 1-.79.86zM14.5 20A17.62 17.62 0 0 1 28 26a15.31 15.31 0 0 0-14.09-14a1 1 0 0 1-.91-1V6.41L3.41 16L13 25.59V21a1 1 0 0 1 1-1h.54z" fill="currentColor"></path>
                            </svg>
                            <span>Confirmar</span>
                        </div>
                        <div class="bg-white border-t-2 border-gray-200 text-center text-emerald-600 p-3 text-xs flex items-center justify-center gap-1">
                            <svg class="size-4" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 32 32">
                                <path d="M28.88 30a1 1 0 0 1-.88-.5A15.19 15.19 0 0 0 15 22v6a1 1 0 0 1-.62.92a1 1 0 0 1-1.09-.21l-12-12a1 1 0 0 1 0-1.42l12-12a1 1 0 0 1 1.09-.21A1 1 0 0 1 15 4v6.11a17.19 17.19 0 0 1 15 17a16.34 16.34 0 0 1-.13 2a1 1 0 0 1-.79.86zM14.5 20A17.62 17.62 0 0 1 28 26a15.31 15.31 0 0 0-14.09-14a1 1 0 0 1-.91-1V6.41L3.41 16L13 25.59V21a1 1 0 0 1 1-1h.54z" fill="currentColor"></path>
                            </svg>
                            <span>Reagendar</span>
                        </div>
                        <div class="bg-white border-t-2 border-gray-200 text-center text-emerald-600 p-3 text-xs flex items-center justify-center gap-1">
                            <svg class="size-4" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 32 32">
                                <path d="M28.88 30a1 1 0 0 1-.88-.5A15.19 15.19 0 0 0 15 22v6a1 1 0 0 1-.62.92a1 1 0 0 1-1.09-.21l-12-12a1 1 0 0 1 0-1.42l12-12a1 1 0 0 1 1.09-.21A1 1 0 0 1 15 4v6.11a17.19 17.19 0 0 1 15 17a16.34 16.34 0 0 1-.13 2a1 1 0 0 1-.79.86zM14.5 20A17.62 17.62 0 0 1 28 26a15.31 15.31 0 0 0-14.09-14a1 1 0 0 1-.91-1V6.41L3.41 16L13 25.59V21a1 1 0 0 1 1-1h.54z" fill="currentColor"></path>
                            </svg>
                            <span>Cancelar</span>
                        </div>
                        <div class="bg-white border-t-2 border-gray-200 text-center text-emerald-600 p-3 text-xs flex items-center justify-center gap-1">
                            <svg class="size-4" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 32 32">
                                <path d="M28.88 30a1 1 0 0 1-.88-.5A15.19 15.19 0 0 0 15 22v6a1 1 0 0 1-.62.92a1 1 0 0 1-1.09-.21l-12-12a1 1 0 0 1 0-1.42l12-12a1 1 0 0 1 1.09-.21A1 1 0 0 1 15 4v6.11a17.19 17.19 0 0 1 15 17a16.34 16.34 0 0 1-.13 2a1 1 0 0 1-.79.86zM14.5 20A17.62 17.62 0 0 1 28 26a15.31 15.31 0 0 0-14.09-14a1 1 0 0 1-.91-1V6.41L3.41 16L13 25.59V21a1 1 0 0 1 1-1h.54z" fill="currentColor"></path>
                            </svg>
                            <span>Suporte</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style>
.zap {
  background-image: url("/public/images/whatsapp-bg.jpg");
}</style>
