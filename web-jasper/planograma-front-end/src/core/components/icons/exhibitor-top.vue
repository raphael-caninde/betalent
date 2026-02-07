<script lang="ts" setup>
const { color } = defineProps<{
  color?: string
}>()
</script>

<template>
  <svg
    width="1567"
    height="1178"
    viewBox="0 0 1567 1178"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M100.818 49.9004H56.6094V1026.74H100.818V49.9004Z" fill="#444141" />
    <path d="M1507.16 49.9004H1462.95V1026.74H1507.16V49.9004Z" fill="#444141" />
    <path d="M1566.25 1065.63H2.30469V1177.08H1566.25V1065.63Z" fill="#444141" />
    <path
      d="M0.266041 1054.64V1007.07L74.2416 972.695H1495.46L1561.46 1012.3L1566.25 1065.63C1044.17 1065.63 522.083 1065.72 0 1065.81C0.0885937 1062.09 0.177263 1058.28 0.354451 1054.56L0.266041 1054.64Z"
      fill="url(#paint0_linear_64_66)"
    />
    <path d="M1507.79 0H48.7891V538H1507.79V0Z" :fill="color || '#E4BE35'" />
    <defs>
      <linearGradient
        id="paint0_linear_64_66"
        x1="783.08"
        y1="972.695"
        x2="783.08"
        y2="1065.81"
        gradientUnits="userSpaceOnUse"
      >
        <stop stop-color="#444141" />
        <stop offset="0.23" stop-color="#969695" />
        <stop offset="0.7" stop-color="#444141" />
        <stop offset="1" stop-color="#444141" />
      </linearGradient>
    </defs>
  </svg>
</template>
