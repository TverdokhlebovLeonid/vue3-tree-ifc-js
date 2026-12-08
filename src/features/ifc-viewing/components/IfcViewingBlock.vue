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
  flex-direction: column
  &__fullscreen
    position: fixed
    top: 0
    left: 0
    width: 100%
    height: 100%
    background-color: $color-bg-light
    z-index: 10
  &__control-panel
    flex-shrink: 0
    &_fullscreen
      position: absolute
      bottom: 5%
      left: 10px
      right: 10px
      width: calc(100% - 20px)
      background-color: transparent
    &_close-btn
      position: fixed
      right: calc( 50% - 23px )
      top: 0
      margin-top: 20px
</style>
