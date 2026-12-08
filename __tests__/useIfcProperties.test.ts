import { shallowRef } from 'vue'
import { flushPromises } from '@vue/test-utils'
import { useIfcProperties } from '@/features/ifc-viewing/composables/useIfcProperties'
import type { IIfcViewerAPI } from '@/features/ifc-viewing/types/ifc'

const createHarness = (modelID: number | null = 0) => {
  const getProperties = vi.fn(async () => ({
    Name: { value: '\\X2\\041A0440043E0432043B044F\\X0\\' },
  }))
  const ifcViewing = shallowRef({
    IFC: { getProperties },
  } as unknown as IIfcViewerAPI)
  const propertiesApi = useIfcProperties({
    ifcViewing,
    getModelID: () => (modelID == null ? undefined : modelID),
  })
  return { getProperties, propertiesApi }
}

describe('useIfcProperties', () => {
  it('reads indirect properties and decodes the name', async () => {
    const { getProperties, propertiesApi } = createHarness()
    await propertiesApi.readProperties(63)

    expect(getProperties).toHaveBeenCalledWith(0, 63, true, true)
    expect(propertiesApi.loading.value).toBe(false)
    expect(propertiesApi.properties.value).toEqual({ Name: { value: 'Кровля' } })
  })

  it('keeps the later element when an earlier read finishes last', async () => {
    const { getProperties, propertiesApi } = createHarness()
    let finishFirst: (value: { Name: { value: string } }) => void = () => undefined
    getProperties.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishFirst = resolve
        }),
    )
    getProperties.mockImplementationOnce(async () => ({ Name: { value: '\\X2\\041B\\X0\\' } }))

    const first = propertiesApi.readProperties(63)
    const second = propertiesApi.readProperties(65)
    expect(propertiesApi.loading.value).toBe(true)
    expect(propertiesApi.properties.value).toBeNull()
    finishFirst({ Name: { value: '\\X2\\041A0440043E0432043B044F\\X0\\' } })
    await Promise.all([first, second])

    expect(propertiesApi.loading.value).toBe(false)
    expect(propertiesApi.properties.value).toEqual({ Name: { value: 'Л' } })
  })

  it('clears properties when the model is missing or the read fails', async () => {
    const missing = createHarness(null)
    await missing.propertiesApi.readProperties(63)
    expect(missing.getProperties).not.toHaveBeenCalled()
    expect(missing.propertiesApi.loading.value).toBe(false)
    expect(missing.propertiesApi.properties.value).toBeNull()

    const { getProperties, propertiesApi } = createHarness()
    await propertiesApi.readProperties(63)
    getProperties.mockRejectedValueOnce(new Error('missing'))
    await propertiesApi.readProperties(70)
    await flushPromises()
    expect(propertiesApi.loading.value).toBe(false)
    expect(propertiesApi.properties.value).toBeNull()
  })

  it('drops a finished read after properties are cleared', async () => {
    const { getProperties, propertiesApi } = createHarness()
    let finish: (value: { Name: { value: string } }) => void = () => undefined
    getProperties.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve
        }),
    )
    const pending = propertiesApi.readProperties(63)
    expect(propertiesApi.loading.value).toBe(true)
    propertiesApi.clearProperties()
    expect(propertiesApi.loading.value).toBe(false)
    finish({ Name: { value: '\\X2\\041B\\X0\\' } })
    await pending
    expect(propertiesApi.loading.value).toBe(false)
    expect(propertiesApi.properties.value).toBeNull()
  })
})
