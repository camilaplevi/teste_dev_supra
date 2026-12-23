<template>
  <div>
    <header class="topbar">
      <div class="topbar__content">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">
          <rect x="3" y="3" width="8" height="8" rx="2" />
          <rect x="17" y="3" width="8" height="8" rx="2" />
          <rect x="3" y="17" width="8" height="8" rx="2" />
          <path d="M17 17h4v4M25 17v8h-8" />
        </svg>
        <span>QR Code Studio</span>
      </div>
    </header>
    <slot />
  </div>
</template>

<style scoped>
.topbar { background: var(--color-primary); color: var(--color-on-primary); }
.topbar__content { display: flex; align-items: center; gap: 12px; max-width: 1120px; margin: 0 auto; padding: 16px; font-size: 1.125rem; font-weight: 700; }
.topbar svg { flex: none; color: var(--color-accent-soft); }
@media (min-width: 600px) { .topbar__content { padding: 18px 24px; } }
</style>
