<script setup lang="ts">
import { nextTick, onUnmounted, ref, watch } from 'vue'
import { Refresh, Upload } from '@element-plus/icons-vue'
import type { ILevelVisibility, IModelLevel } from '@/features/ifc-viewing/types/ifc'
import { IFC_VIEWING_TOOLS } from '@/features/ifc-viewing/constants/ifcViewingTools'
import { TEXT_HELP_PLANE } from '@/features/ifc-viewing/constants/dataIfcViewing'
import { useIfcViewer } from '@/features/ifc-viewing/composables/useIfcViewer'
import { useIfcSubsets } from '@/features/ifc-viewing/composables/useIfcSubsets'
import { useIfcTools } from '@/features/ifc-viewing/composables/useIfcTools'
import { useNavCube } from '@/features/ifc-viewing/composables/useNavCube'
import { useIfcProperties } from '@/features/ifc-viewing/composables/useIfcProperties'
import type { IfcValue } from '@/features/ifc-viewing/utils/decodeIfcString'

const props = defineProps<{
  isFullscreen: boolean
  toolCommand: { key: number; name: string } | null
  levelHighlight: number[] | null
  selectedExpressId: number | null
  levelVisibility: ILevelVisibility[]
}>()
const activeTool = defineModel<string>('activeTool', { default: '' })
const emits = defineEmits<{
  (e: 'set-model', value: IModelLevel[]): void
  (e: 'element-properties', value: IfcValue | null): void
  (e: 'properties-loading', value: boolean): void
}>()

let resetSubsets = (): void => undefined
let setSpatialStructure = async (): Promise<void> => undefined
let resetActiveTool = (): void => undefined
let clearProperties = (): void => undefined

const {
  file,
  container,
  ifcViewing,
  model,
  scene,
  getModelID,
  handleFileUpload,
  resetView,
  resizeViewer,
  dispose,
} = useIfcViewer({
  onLoadStart: () => {
    resetSubsets()
    clearProperties()
  },
  onModelReady: () => resetSubsets(),
  onSpatialStructure: () => setSpatialStructure(),
  onFileSelected: () => resetActiveTool(),
})

const subsets = useIfcSubsets({
  ifcViewing,
  scene,
  getModelID,
  onLevels: (levels: IModelLevel[]) => emits('set-model', levels),
})
resetSubsets = subsets.resetSubsets
setSpatialStructure = subsets.setSpatialStructure

const cube = ref<HTMLDivElement>()
const navCube = useNavCube({ ifcViewing, model, cube })

const {
  modelCoordinates,
  toolSelection,
  setMovingMouse,
  setDoubleChoice,
  setRightChoice,
} = useIfcTools({
  ifcViewing,
  activeTool,
  onActivateNavCube: navCube.activate,
  onDeactivateNavCube: navCube.deactivate,
})
resetActiveTool = () => toolSelection('')

const highlightModelLevel = subsets.highlightModelLevel
const setLevelVisibility = subsets.setLevelVisibility
const {
  properties,
  loading: propertiesLoading,
  readProperties,
  clearProperties: clearLoadedProperties,
} = useIfcProperties({ ifcViewing, getModelID })
clearProperties = clearLoadedProperties

watch(
  () => props.toolCommand,
  (command) => {
    if (!command) return
    toolSelection(command.name)
  },
)
watch(
  () => props.levelHighlight,
  (level) => {
    if (level == null) return
    highlightModelLevel(level)
  },
)
watch(
  () => props.selectedExpressId,
  (expressID) => {
    if (expressID == null) {
      clearProperties()
      return
    }
    void readProperties(expressID)
  },
)
watch(properties, (value) => {
  emits('element-properties', value)
})
watch(propertiesLoading, (value) => {
  emits('properties-loading', value)
})
let appliedVisibility = 0
watch(
  () => props.levelVisibility,
  (commands) => {
    const start = commands.length < appliedVisibility ? 0 : appliedVisibility
    for (const command of commands.slice(start)) setLevelVisibility(command)
    appliedVisibility = commands.length
  },
)
watch(
  () => props.isFullscreen,
  () => {
    nextTick(() => resizeViewer())
  },
)
onUnmounted(() => {
  navCube.deactivate()
  subsets.resetSubsets()
  dispose()
})
</script>

<template>
  <div class="ifc-viewing">
    <div class="ifc-viewing__buttons">
      <div class="ifc-viewing__buttons_upload">
        <el-tooltip effect="dark" content="Загрузить свой файл формата IFC">
          <el-button type="primary" link>
            <label for="inputFile">
              <input
                id="inputFile"
                ref="file"
                type="file"
                accept=".ifc"
                hidden
                @change="handleFileUpload"
              />
              <span>Загрузить файл IFC</span>
              <el-icon class="el-icon--right"><Upload /></el-icon>
            </label>
          </el-button>
        </el-tooltip>
      </div>
      <el-text v-if="activeTool === IFC_VIEWING_TOOLS.createPlane" type="success" size="small">
        {{ TEXT_HELP_PLANE }}
      </el-text>
      <el-tooltip effect="dark" content="Исходный вид модели IFC" placement="bottom-end">
        <el-button type="primary" size="small" plain :icon="Refresh" @click="resetView" />
      </el-tooltip>
    </div>
    <div
      v-if="activeTool === IFC_VIEWING_TOOLS.createCoordinates"
      class="ifc-viewing__coordinates"
    >
      <span v-for="(coordinate, key) in modelCoordinates" :key="key">
        {{ key }}: {{ coordinate }}
      </span>
    </div>
    <div
      class="ifc-viewing__container"
      ref="container"
      tabindex="0"
      @mousemove="setMovingMouse"
      @contextmenu.prevent="setRightChoice"
      @dblclick="setDoubleChoice"
    >
      <div ref="cube" class="ifc-viewing__container_cube" />
    </div>
  </div>
</template>

<style scoped lang="sass">
.ifc-viewing
  flex: 1
  min-height: 220px
  display: flex
  flex-direction: column
  position: relative
  &__buttons
    flex-shrink: 0
    display: flex
    flex-direction: row
    align-items: center
    justify-content: space-between
    margin: 10px 0
    &_upload
      button
        padding: 0
        label
          padding: 5px
          cursor: pointer
  &__coordinates
    display: flex
    flex-direction: column
    position: absolute
    z-index: 1
    padding: 10px
    span
      color: $color-text-dark
  &__container
    flex: 1
    min-height: 0
    overflow: hidden
    position: relative
    &:focus-visible
      outline: none !important
    &_cube
      width: 100px
      height: 100px
      position: absolute
      right: 20px
      z-index: 1
</style>
