<template>
  <div class="word-cloud-list">
    <span
      v-for="item in items"
      :key="item.name"
      class="word-chip"
      :style="{ fontSize: `${12 + item.value / 8}px` }"
    >
      {{ item.name }}
    </span>
  </div>
</template>

<script setup>
defineProps({
  items: {
    type: Array,
    default: () => []
  }
})
</script>

