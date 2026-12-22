<script setup lang="ts">
import { computed } from 'vue'
import type { IfcValue } from '@/features/ifc-viewing/utils/decodeIfcString'
import { formatIfcProperties } from '@/features/ifc-viewing/utils/formatIfcProperties'

const props = withDefaults(
  defineProps<{
    properties?: IfcValue | null
    loading?: boolean
  }>(),
  { properties: null, loading: false },
)

const selected = computed(() => {
  const value = props.properties
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value
})
const groups = computed(() => formatIfcProperties(selected.value))
</script>

<template>
  <section class="ifc-properties">
    <el-text size="large" tag="b" type="primary">Свойства</el-text>
    <p v-if="loading" class="ifc-properties__empty">Загрузка…</p>
    <p v-else-if="selected == null" class="ifc-properties__empty">Выберите строку в дереве</p>
    <p v-else-if="!groups.length" class="ifc-properties__empty">Нет отображаемых свойств</p>
    <template v-else>
      <div v-for="(group, groupIndex) in groups" :key="groupIndex" class="ifc-properties__group">
        <el-text tag="b">{{ group.title }}</el-text>
        <dl v-if="group.lines.length">
          <template v-for="(line, lineIndex) in group.lines" :key="lineIndex">
            <dt>{{ line.label }}</dt>
            <dd>{{ line.value }}</dd>
          </template>
        </dl>
      </div>
    </template>
  </section>
</template>

<style scoped lang="sass">
.ifc-properties
  min-width: 0
  max-height: 360px
  padding-top: 14px
  overflow: auto
  border-top: 1px solid $color-line
  &__empty
    margin: 10px 0 0
    color: var(--el-text-color-secondary)
  &__group
    margin-top: 12px
  dl
    margin: 8px 0 0
  dt
    color: var(--el-text-color-secondary)
    font-size: 12px
  dd
    margin: 0 0 8px
    overflow-wrap: anywhere
</style>
