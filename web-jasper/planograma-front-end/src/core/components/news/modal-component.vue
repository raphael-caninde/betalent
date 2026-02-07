<script setup lang="tsx">
interface ModalComponent {
  hide?: () => void
  header: string
  type?: 'small' | 'medium' | 'large'
}

const { hide, type = 'medium' } = defineProps<ModalComponent>()

const visible = defineModel<boolean>('visible')

const types = {
  small: {
    header: 'lg:!text-base  lg:!text-left lg:!pl-3',
    width: '!max-w-[480px]'
  },
  medium: {
    width: '!max-w-[1100px]',
    header: ''
  },
  large: {
    width: '!max-w-[1400px]',
    header: ''
  }
}
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    class="w-full h-dvh !min-w-[0px] lg:mx-10 lg:max-w-[500px] lg:h-fit lg:!max-h-[90vh] modal-mobile"
    :class="types[type].width"
    @hide="hide"
  >
    <template #header>
      <p
        class="text-lg text-left w-full lg:text-2xl font-bold lg:text-center lg:pl-10"
        :class="types[type].header"
      >
        {{ header }}
      </p>
    </template>

    <div class="pt-10 lg:pt-0 lg:px-3">
      <slot />
    </div>

    <template #footer>
      <slot name="footer" />
    </template>
  </Dialog>
</template>

<style lang="css">
.modal-mobile {
  .p-dialog-footer {
    margin-top: auto;

    @media (max-width: 992px) {
      padding-top: 20px;

      border-top: 1px solid theme('colors.neutral.100');
    }
  }

  .p-dialog-header {
    @media (max-width: 992px) {
      border-bottom: 1px solid theme('colors.neutral.100');
    }
  }
}

.app-dark {
  .modal-mobile {
    .p-dialog-footer {
      @media (max-width: 992px) {
        border-top: 1px solid theme('colors.neutral.800');
      }
    }

    .p-dialog-header {
      @media (max-width: 992px) {
        border-bottom: 1px solid theme('colors.neutral.800');
      }
    }
  }
}
</style>
