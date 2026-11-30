import { decodeIfcString, decodeIfcValues } from '@/features/ifc-viewing/utils/decodeIfcString'

describe('decodeIfcString', () => {
  it('decodes the demo roof, storey and stair names', () => {
    expect(decodeIfcString('\\X2\\041A0440043E0432043B044F\\X0\\')).toBe('Кровля')
    expect(decodeIfcString('1-\\X2\\0439\\X0\\ \\X2\\044D044204300436\\X0\\')).toBe('1-й этаж')
    expect(
      decodeIfcString(
        '\\X2\\04210431043E0440043A0430\\X0\\ - \\X2\\041B043504410442043D043804460430\\X0\\ \\X2\\041B\\X0\\1',
      ),
    ).toBe('Сборка - Лестница Л1')
  })

  it('leaves an ordinary string unchanged', () => {
    expect(decodeIfcString('Wall-1')).toBe('Wall-1')
  })

  it('decodes a UTF-32 page', () => {
    expect(decodeIfcString('\\X4\\0000041A\\X0\\')).toBe('К')
  })

  it('decodes nested property values without changing the source', () => {
    const source = {
      Name: { value: '\\X2\\041A0440043E0432043B044F\\X0\\' },
      psets: [{ Name: { value: '\\X2\\04210431043E0440043A0430\\X0\\' }, count: 2 }],
    }
    expect(decodeIfcValues(source)).toEqual({
      Name: { value: 'Кровля' },
      psets: [{ Name: { value: 'Сборка' }, count: 2 }],
    })
    expect(source.Name.value).toBe('\\X2\\041A0440043E0432043B044F\\X0\\')
  })

  it('reuses the decoded object for a shared or cyclic reference', () => {
    const child = { value: '\\X2\\041B\\X0\\' }
    const source = { a: child, b: child }
    const decoded = decodeIfcValues(source) as { a: { value: string }; b: { value: string } }
    expect(decoded.a).toBe(decoded.b)
    expect(decoded.a.value).toBe('Л')
    expect(child.value).toBe('\\X2\\041B\\X0\\')

    const cyclic: { name: string; self?: object } = { name: '\\X2\\041B\\X0\\' }
    cyclic.self = cyclic
    const decodedCyclic = decodeIfcValues(cyclic) as {
      name: string
      self: { name: string; self: object }
    }
    expect(decodedCyclic.name).toBe('Л')
    expect(decodedCyclic.self).toBe(decodedCyclic)
    expect(decodedCyclic.self.name).toBe('Л')
  })
})
