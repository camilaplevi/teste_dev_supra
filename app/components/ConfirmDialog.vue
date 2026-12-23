<script setup lang="ts">
defineProps<{
  title: string
  message: string
  confirmLabel: string
}>()
const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const dialog = ref<HTMLDialogElement | null>(null)

onMounted(() => dialog.value?.showModal())

function onClose() {
  if (dialog.value?.returnValue === 'confirm') emit('confirm')
  else emit('cancel')
}
</script>

<template>
  <dialog ref="dialog" aria-labelledby="dialog-title" aria-describedby="dialog-message" @close="onClose" @click.self="dialog?.close()">
    <form method="dialog">
      <h2 id="dialog-title">{{ title }}</h2>
      <p id="dialog-message">{{ message }}</p>

      <slot />

      <div class="buttons">
        <button value="cancel" class="cancel" autofocus>Cancelar</button>
        <button value="confirm" class="confirm">{{ confirmLabel }}</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
dialog { width: min(440px, calc(100% - 32px)); max-height: calc(100dvh - 32px); padding: 0; border: 0; border-radius: var(--radius-card); background: var(--color-surface); color: var(--color-text); }
dialog::backdrop { background: var(--color-backdrop); }

form { display: flex; flex-direction: column; gap: 16px; padding: 24px; }
h2 { margin: 0; color: var(--color-primary); font-size: 1.3125rem; }
p { margin: -8px 0 0; color: var(--color-text-muted); }

.buttons { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.buttons button { min-height: var(--control-height); border-radius: var(--radius-control); font-weight: 700; }
.cancel { border: 1.5px solid var(--color-primary); background: var(--color-surface); color: var(--color-primary); }
.confirm { border: 0; background: var(--color-danger); color: var(--color-on-primary); }
.buttons button:hover { filter: brightness(0.93); }
</style>
