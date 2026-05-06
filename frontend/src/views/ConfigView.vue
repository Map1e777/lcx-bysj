<template>
  <div class="page-shell">
    <div class="page-header">
      <div>
        <h1 class="page-title">系统配置与数据管理</h1>
        <div class="page-subtitle">统一管理时间范围、预警阈值、基础字典与模拟数据刷新。</div>
      </div>
      <div class="detail-actions">
        <el-button type="primary" @click="saveThresholds">保存阈值</el-button>
        <el-button @click="saveRanges">保存时间范围</el-button>
        <el-button @click="saveDictionary">保存字典</el-button>
        <el-button type="warning" @click="refreshData">刷新模拟数据</el-button>
      </div>
    </div>

    <div class="panel-grid">
      <PanelCard class="span-6" title="时间范围配置" subtitle="当前驾驶舱统一可选范围">
        <el-table :data="ranges" style="width: 100%;">
          <el-table-column prop="label" label="显示名称">
            <template #default="{ row }">
              <el-input v-model="row.label" />
            </template>
          </el-table-column>
          <el-table-column prop="value" label="编码">
            <template #default="{ row }">
              <el-input v-model="row.value" />
            </template>
          </el-table-column>
        </el-table>
      </PanelCard>

      <PanelCard class="span-6" title="预警阈值配置" subtitle="用于演示场景中的预警判断">
        <el-table :data="thresholds" style="width: 100%;">
          <el-table-column prop="label" label="阈值项" />
          <el-table-column prop="description" label="说明" />
          <el-table-column label="当前值" width="180">
            <template #default="{ row }">
              <el-input-number v-model="row.value" :min="0" :max="999" />
            </template>
          </el-table-column>
        </el-table>
      </PanelCard>

      <PanelCard class="span-12" title="字典配置" subtitle="区县、资源类型、问题标签">
        <div class="dictionary-grid">
          <div class="dictionary-card">
            <div class="dictionary-title">区县字典</div>
            <el-input v-model="dictionary.regionsText" type="textarea" :rows="5" placeholder="使用中文逗号分隔" />
          </div>
          <div class="dictionary-card">
            <div class="dictionary-title">资源类型字典</div>
            <el-input v-model="dictionary.resourceTypesText" type="textarea" :rows="5" placeholder="使用中文逗号分隔" />
          </div>
          <div class="dictionary-card">
            <div class="dictionary-title">问题标签字典</div>
            <el-input v-model="dictionary.issueTagsText" type="textarea" :rows="5" placeholder="使用中文逗号分隔" />
          </div>
        </div>
      </PanelCard>

      <PanelCard class="span-12" title="数据刷新结果" subtitle="便于答辩时演示数据更新">
        <div class="focus-banner">
          {{ refreshResult || '尚未执行模拟数据刷新。' }}
        </div>
      </PanelCard>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import PanelCard from '../components/PanelCard.vue'
import {
  getConfigDictionary,
  getConfigThresholds,
  getRanges,
  refreshMockData,
  updateConfigDictionary,
  updateConfigRanges,
  updateConfigThresholds
} from '../api/dashboard'

const ranges = ref([])
const thresholds = ref([])
const refreshResult = ref('')
const dictionary = reactive({
  regionsText: '',
  resourceTypesText: '',
  issueTagsText: ''
})

const parseText = (value) => value.split(/[，,\n]/).map((item) => item.trim()).filter(Boolean)

const loadData = async () => {
  const [rangeRes, thresholdRes, dictionaryRes] = await Promise.all([
    getRanges(),
    getConfigThresholds(),
    getConfigDictionary()
  ])
  ranges.value = rangeRes.data.data
  thresholds.value = thresholdRes.data.data
  const dictionaryData = dictionaryRes.data.data
  dictionary.regionsText = (dictionaryData.regions || []).join('，')
  dictionary.resourceTypesText = (dictionaryData.resourceTypes || []).join('，')
  dictionary.issueTagsText = (dictionaryData.issueTags || []).join('，')
}

const saveThresholds = async () => {
  await updateConfigThresholds(thresholds.value.map((item) => ({ key: item.key, value: item.value })))
  ElMessage.success('预警阈值已保存')
}

const saveRanges = async () => {
  await updateConfigRanges(ranges.value.map((item) => ({ label: item.label, value: item.value })))
  ElMessage.success('时间范围配置已保存')
}

const saveDictionary = async () => {
  await updateConfigDictionary({
    regions: parseText(dictionary.regionsText),
    resourceTypes: parseText(dictionary.resourceTypesText),
    issueTags: parseText(dictionary.issueTagsText)
  })
  ElMessage.success('字典配置已保存')
}

const refreshData = async () => {
  const response = await refreshMockData()
  refreshResult.value = `${response.data.data.message}（${response.data.data.refreshedAt}）`
  ElMessage.success('模拟数据已刷新')
}

onMounted(loadData)
</script>
