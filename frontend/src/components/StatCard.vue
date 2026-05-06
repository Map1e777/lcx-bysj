<template>
  <div class="panel-card">
    <div class="muted-text">{{ label }}</div>
    <div style="display: flex; align-items: baseline; gap: 10px; margin-top: 12px;">
      <span style="font-size: 34px; font-weight: 700;">{{ value }}</span>
      <span :class="trendClass">{{ trend }}</span>
    </div>
    <div class="muted-text" style="margin-top: 10px;">{{ tip }}</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: { type: String, default: '' },
  value: { type: [String, Number], default: '' },
  trend: { type: String, default: '' },
  tip: { type: String, default: '' },
  type: { type: String, default: 'success' }
})

const trendClass = computed(() => {
  if (props.type === 'danger') return 'tag-danger'
  if (props.type === 'warning') return 'tag-warning'
  return 'tag-success'
})
</script>

