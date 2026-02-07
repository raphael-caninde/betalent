<script lang="ts" setup>
interface Props {
  shelfColor?: string
}

defineProps<Props>()
</script>

<template>
  <svg
    viewBox="0 0 3091 405"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    preserveAspectRatio="xMidYMid meet"
  >
    <path d="M0 368L0 405L3091 405V368L0 368Z" fill="#1B2226" />
    <path
      d="M3088.5 367C2060.5 367 1028.5 369 0.5 369C20.2681 349 96.2319 326 116 306C1105.14 306 1992.36 303.607 2981.5 303.5C3000.6 323.5 3064 348 3088.5 367Z"
      fill="#1B2226"
    />
    <path
      d="M1715 354.78C1199 358.481 683 362.299 167 366C189.62 345.295 212.241 324.705 234.861 304H1693.76C1700.8 320.888 1707.96 337.892 1715 354.78Z"
      :fill="shelfColor || '#787878'"
    />
    <path
      d="M156.198 364H0C35.9835 344.038 71.9668 323.962 107.95 304C146.595 304.228 185.24 304.456 224 304.684C201.438 324.418 178.876 344.152 156.198 364Z"
      :fill="shelfColor || '#787878'"
    />
    <path
      d="M1377 357.781C1893 361.482 2409 365.299 2925 369C2901.11 347.372 2877.11 325.628 2853.22 304H1398.7C1391.43 321.927 1384.27 339.854 1377 357.781Z"
      :fill="shelfColor || '#787878'"
    />
    <path
      d="M2935.2 367H3091C3054.53 346 3017.95 325 2981.48 304C2942.36 304.228 2903.12 304.571 2864 304.799C2887.77 325.571 2911.43 346.228 2935.2 367Z"
      :fill="shelfColor || '#787878'"
    />
    <path d="M456 356H2613L2520.27 73H548.727L456 356Z" fill="url(#paint0_linear_35_1089)" />
    <path d="M1897 0H1171V197H1897V0Z" fill="url(#paint1_linear_35_1089)" />
    <path d="M1251.11 247L1171 197H1438V247H1251.11Z" fill="#1F1F1F" />
    <path d="M1806.56 247L1886 197H1621V247H1806.56Z" fill="#1F1F1F" />
    <path d="M1297 253H1268V273H1297V253Z" fill="#141414" />
    <path d="M1297 292H1268V311H1297V292Z" fill="#141414" />
    <path d="M1349 253H1320V273H1349V253Z" fill="#141414" />
    <path d="M1349 292H1320V311H1349V292Z" fill="#141414" />
    <path d="M1391 253H1361V273H1391V253Z" fill="#141414" />
    <path d="M1391 292H1361V311H1391V292Z" fill="#141414" />
    <path d="M1704 253H1673V273H1704V253Z" fill="#141414" />
    <path d="M1704 292H1673V311H1704V292Z" fill="#141414" />
    <path d="M1755 253H1725V273H1755V253Z" fill="#141414" />
    <path d="M1755 292H1725V311H1755V292Z" fill="#141414" />
    <path d="M1796 253H1766V273H1796V253Z" fill="#141414" />
    <path d="M1796 292H1766V311H1796V292Z" fill="#141414" />
    <path d="M1615 197H1438V299H1615V197Z" fill="url(#paint2_linear_35_1089)" />
    <defs>
      <linearGradient
        id="paint0_linear_35_1089"
        x1="456"
        y1="214.5"
        x2="2613"
        y2="214.5"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0.05" :stop-color="shelfColor || '#6A6B6F'" />
        <stop offset="0.22" :stop-color="shelfColor || '#777779'" />
        <stop offset="0.35" :stop-color="shelfColor || '#747474'" />
        <stop offset="0.46" :stop-color="shelfColor || '#A3A2A0'" />
        <stop offset="0.61" :stop-color="shelfColor || '#929091'" />
        <stop offset="0.74" :stop-color="shelfColor || '#77777A'" />
        <stop offset="0.86" :stop-color="shelfColor || '#777779'" />
        <stop offset="1" :stop-color="shelfColor || '#747379'" />
      </linearGradient>
      <linearGradient
        id="paint1_linear_35_1089"
        x1="1171"
        y1="98.5"
        x2="1896.9"
        y2="98.5"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0.05" :stop-color="shelfColor || '#6A6B6F'" />
        <stop offset="0.22" :stop-color="shelfColor || '#777779'" />
        <stop offset="0.35" :stop-color="shelfColor || '#747474'" />
        <stop offset="0.46" :stop-color="shelfColor || '#A3A2A0'" />
        <stop offset="0.61" :stop-color="shelfColor || '#929091'" />
        <stop offset="0.74" :stop-color="shelfColor || '#77777A'" />
        <stop offset="0.86" :stop-color="shelfColor || '#777779'" />
        <stop offset="1" :stop-color="shelfColor || '#747379'" />
      </linearGradient>
      <linearGradient
        id="paint2_linear_35_1089"
        x1="1438"
        y1="248"
        x2="1615"
        y2="248"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0.05" :stop-color="shelfColor || '#6A6B6F'" />
        <stop offset="0.22" :stop-color="shelfColor || '#777779'" />
        <stop offset="0.35" :stop-color="shelfColor || '#747474'" />
        <stop offset="0.46" :stop-color="shelfColor || '#A3A2A0'" />
        <stop offset="0.61" :stop-color="shelfColor || '#929091'" />
        <stop offset="0.74" :stop-color="shelfColor || '#77777A'" />
        <stop offset="0.86" :stop-color="shelfColor || '#777779'" />
        <stop offset="1" :stop-color="shelfColor || '#747379'" />
      </linearGradient>
    </defs>
  </svg>
</template>
