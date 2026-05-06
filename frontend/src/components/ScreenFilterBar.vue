<template>
  <div class="filter-bar">
    <el-select v-model="localValue.range" style="width: 130px;" @change="emitChange">
      <el-option v-for="item in ranges" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>
    <el-select v-model="localValue.region" style="width: 150px;" @change="emitChange">
      <el-option label="全市" value="all" />
      <el-option v-for="item in regions" :key="item" :label="item" :value="item" />
    </el-select>
    <slot />
  </div>
</template>

<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ range: 'today', region: 'all' })
  },
  regions: {
    type: Array,
    default: () => []
  },
  ranges: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const localValue = reactive({
  range: props.modelValue.range,
  region: props.modelValue.region
})

watch(
  () => props.modelValue,
  (value) => {
    localValue.range = value.range
    localValue.region = value.region
  },
  { deep: true }
)

const emitChange = () => {
  const next = { range: localValue.range, region: localValue.region }
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

