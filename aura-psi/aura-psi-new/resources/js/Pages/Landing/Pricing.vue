<script setup>
import LandingPage from "@/Layouts/LandingPage.vue";
import PlansSections from "./Components/Pricing/PlansSection.vue";

const props = defineProps({
    plans: {
        type: Array,
        required: true,
    },
    currentPlan: Object,
    onGenericTrial: Boolean,
    user: Object,
    trialDaysLeft: Number,
    oldSubscription: Object
});


</script>

<template>
    <LandingPage title="Valores">
        <PlansSections :plans="props.plans" :currentPlan="props.currentPlan" :onGenericTrial="props.onGenericTrial" :trialDaysLeft="props.trialDaysLeft" :user="props.user" :old_subscription="props.oldSubscription" />
    </LandingPage>
</template>
