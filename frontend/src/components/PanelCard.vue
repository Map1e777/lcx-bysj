<template>
  <section class="panel-card">
    <div class="panel-title">
      <span>{{ title }}</span>
      <small>{{ subtitle }}</small>
    </div>
    <slot />
  </section>
</template>

<script setup>
defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' }
})
</script>

