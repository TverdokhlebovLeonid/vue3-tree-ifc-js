import { shallowRef } from 'vue'
import type { ShallowRef } from 'vue'
import type { IIfcViewerAPI } from '@/features/ifc-viewing/types/ifc'
import { decodeIfcValues, type IfcValue } from '@/features/ifc-viewing/utils/decodeIfcString'

type UseIfcPropertiesOptions = {
  ifcViewing: ShallowRef<IIfcViewerAPI | undefined>
  getModelID: () => number | undefined
}

export const useIfcProperties = (options: UseIfcPropertiesOptions) => {
  const properties = shallowRef<IfcValue | null>(null)
  let requestId = 0

  const clearProperties = (): void => {
    requestId += 1
    properties.value = null
  }

  const readProperties = async (expressID: number): Promise<void> => {
    const request = ++requestId
    const modelID = options.getModelID()
    const viewer = options.ifcViewing.value
    if (modelID == null || !viewer) {
      properties.value = null
      return
    }
    properties.value = null
    try {
      const raw = await viewer.IFC.getProperties(modelID, expressID, true, true)
      if (request !== requestId) return
      properties.value = raw == null ? null : decodeIfcValues(raw)
    } catch {
      if (request !== requestId) return
      properties.value = null
    }
  }

  return { properties, readProperties, clearProperties }
}
