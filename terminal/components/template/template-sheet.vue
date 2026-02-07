<template>
  <table class="a4">
    <thead>
      <slot name="thead"></slot>
    </thead>
    <tbody>
      <slot name="tbody"></slot>
    </tbody>
  </table>
</template>

<style>
@reference "tailwindcss";
.a4 {
  width: 100%;
  max-width: 210mm;
  box-sizing: border-box;
  @apply flex flex-col border-2 border-black;

  [data-slot='checkbox'] {
    @apply border-black;
  }

  [data-slot='template-radio-group-item'] {
    @apply h-6 w-6 border-black;
  }

  [role='radiogroup'] {
    @apply gap-0;
  }

  label {
    @apply block;
  }
}
</style>
