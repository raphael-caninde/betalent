<script setup>
import LandingPage from '@/Layouts/LandingPage.vue';
import Testimonials from './Components/Index/Testimonials.vue';
import HeroSection from './Components/Index/HeroSection.vue';
import FeatureSection from './Components/Index/FeatureSection.vue';
import AiSection from './Components/Index/AiSection.vue';
import FAQSection from './Components/Index/FAQSection.vue';
import PlatformPreview from './Components/Index/PlatformPreview.vue';
</script>

<template>
  <LandingPage>
    <HeroSection />
    <FeatureSection />
    <PlatformPreview />
    <AiSection />
    <Testimonials />
    <FAQSection />
  </LandingPage>
</template>

<style scoped>
/* Exemplo de transição global e tipografia */
body {
  font-family: 'Inter', sans-serif;
  transition: background-color 0.3s, color 0.3s;
}
</style>
