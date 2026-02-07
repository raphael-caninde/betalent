<script setup>
import DeletePatientSection from "./Sections/DeletePatientSection.vue";
import GeneralInfoSection from "./Sections/GeneralInfoSection.vue";

/* Props */
const props = defineProps({
    patient: {
        type: Object,
        default: () => ({}),
    },
});

const emit = defineEmits(["upate-notification"]);

function handleChildNotification(notification){
    emit("upate-notification", notification)
}
</script>

<template>
    <section :id="`panel-Geral`" role="tabpanel" class="space-y-4 opacity-100 transition duration-300">
        <GeneralInfoSection :patient="patient" @upate-notification="handleChildNotification" />
        <DeletePatientSection :patient="patient" @delete-notification="handleChildNotification" />
    </section>
</template>
