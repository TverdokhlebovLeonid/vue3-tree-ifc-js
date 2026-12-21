<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import IfcViewing from '@/features/ifc-viewing/components/IfcViewing.vue'
import IfcViewingTools from '@/features/ifc-viewing/components/IfcViewingTools.vue'
import IfcViewingRequisites from '@/features/ifc-viewing/components/IfcViewingRequisites.vue'
import { useFullscreen } from '@/features/ifc-viewing/composables/useFullscreen'
import type {
  ILevelHighlight,
  ILevelVisibility,
  IModelLevel,
} from '@/features/ifc-viewing/types/ifc'
import type { IfcValue } from '@/features/ifc-viewing/utils/decodeIfcString'

const activeTool = ref('')
const modelLevels = ref<IModelLevel[]>([])
const levelHighlight = ref<number[] | null>(null)
const selectedExpressID = ref<number | null>(null)
const properties = shallowRef<IfcValue | null>(null)
const propertiesLoading = ref(false)
const levelVisibility = ref<ILevelVisibility[]>([])
const toolCommand = ref<{ key: number; name: string } | null>(null)
let toolCommandKey = 0
const { isFullscreen, toggle: openFullscreen, close: closeButtonFullscreen } = useFullscreen()

const onToolSelection = (tool: string): void => {
  toolCommandKey += 1
  toolCommand.value = { key: toolCommandKey, name: tool }
}
const onLevelHighlight = (level: ILevelHighlight): void => {
  levelHighlight.value = level.ids
  selectedExpressID.value = level.expressID
}
const onLevelVisibility = (data: ILevelVisibility): void => {
  levelVisibility.value = [...levelVisibility.value, data]
}
const onElementProperties = (value: IfcValue | null): void => {
  properties.value = value
}
const onPropertiesLoading = (value: boolean): void => {
  propertiesLoading.value = value
}
const onSetModel = (model: IModelLevel[]): void => {
  modelLevels.value = model
  levelVisibility.value = []
  selectedExpressID.value = null
  properties.value = null
  propertiesLoading.value = false
}
</script>

<template>
  <div class="ifc-viewing-block" :class="{ 'ifc-viewing-block__fullscreen': isFullscreen }">
    <IfcViewing
      v-model:active-tool="activeTool"
      :is-fullscreen="isFullscreen"
      :tool-command="toolCommand"
      :level-highlight="levelHighlight"
      :selected-express-id="selectedExpressID"
      :level-visibility="levelVisibility"
      @set-model="onSetModel"
      @element-properties="onElementProperties"
      @properties-loading="onPropertiesLoading"
    />
    <div
      class="ifc-viewing-block__control-panel"
      :class="{ 'ifc-viewing-block__control-panel_fullscreen': isFullscreen }"
    >
      <IfcViewingTools
        :active-tool="activeTool"
        @tool-selection="onToolSelection"
        @open-fullscreen="openFullscreen"
      />
      <IfcViewingRequisites
        v-show="!isFullscreen"
        :model-levels="modelLevels"
        :properties="properties"
        :loading="propertiesLoading"
        @level-highlight="onLevelHighlight"
        @level-visibility="onLevelVisibility"
      />
      <el-button
        v-if="isFullscreen"
        class="ifc-viewing-block__control-panel_close-btn"
        type="primary"
        plain
        @click="closeButtonFullscreen"
      >
        Закрыть
      </el-button>
    </div>
  </div>
</template>
<style scoped lang="sass">
.ifc-viewing-block
  flex: 1
  min-height: 0
  display: flex
  flex-direction: row
  align-items: stretch
  gap: 16px
  &__fullscreen
    position: fixed
    top: 0
    left: 0
    width: 100%
    height: 100%
    gap: 0
    background-color: $color-stage
    z-index: 10
    :deep(.ifc-viewing)
      padding: 0
      border-radius: 0
      box-shadow: none
    :deep(.ifc-tools)
      width: max-content
      max-width: 100%
      padding: 10px
      border-radius: 16px
      background: rgba(255, 255, 255, 0.94)
  &__control-panel
    flex: 0 1 420px
    min-width: 300px
    min-height: 0
    overflow: auto
    padding: 14px
    border: 1px solid $color-line
    border-radius: 18px
    background: $color-light
    box-shadow: 0 12px 32px rgba(16, 24, 40, 0.08)
    &_fullscreen
      position: absolute
      bottom: 24px
      left: 16px
      right: auto
      width: max-content
      max-width: calc(100% - 32px)
      min-width: 0
      overflow: visible
      padding: 0
      border: 0
      border-radius: 0
      background-color: transparent
      box-shadow: none
    &_close-btn
      position: fixed
      top: 20px
      left: 50%
      right: auto
      z-index: 2
      margin: 0
      transform: translateX(-50%)

@media (max-width: 980px)
  .ifc-viewing-block:not(.ifc-viewing-block__fullscreen)
    flex-direction: column
    .ifc-viewing-block__control-panel
      flex-basis: auto
      max-height: 46vh
</style>
