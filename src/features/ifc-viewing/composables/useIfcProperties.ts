import { ref, shallowRef } from 'vue'
import type { ShallowRef } from 'vue'
import type { IIfcViewerAPI } from '@/features/ifc-viewing/types/ifc'
import { decodeIfcValues, type IfcValue } from '@/features/ifc-viewing/utils/decodeIfcString'

type UseIfcPropertiesOptions = {
  ifcViewing: ShallowRef<IIfcViewerAPI | undefined>
  getModelID: () => number | undefined
}

export const useIfcProperties = (options: UseIfcPropertiesOptions) => {
  const properties = shallowRef<IfcValue | null>(null)
  const loading = ref(false)
  let requestId = 0

  const clearProperties = (): void => {
    requestId += 1
    properties.value = null
    loading.value = false
  }

  const readProperties = async (expressID: number): Promise<void> => {
    const request = ++requestId
    const modelID = options.getModelID()
    const viewer = options.ifcViewing.value
    if (modelID == null || !viewer) {
      properties.value = null
      loading.value = false
      return
    }
    properties.value = null
    loading.value = true
    try {
      const raw = await viewer.IFC.getProperties(modelID, expressID, true, true)
      if (request !== requestId) return
      properties.value = raw == null ? null : decodeIfcValues(raw)
      loading.value = false
    } catch {
      if (request !== requestId) return
      properties.value = null
      loading.value = false
    }
  }

  return { properties, loading, readProperties, clearProperties }
}
