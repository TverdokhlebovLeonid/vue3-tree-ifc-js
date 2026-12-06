import { formatIfcProperties } from '@/features/ifc-viewing/utils/formatIfcProperties'

describe('formatIfcProperties', () => {
  it('returns no groups when nothing is selected', () => {
    expect(formatIfcProperties(null)).toEqual([])
  })

  it('lists readable attributes and skips placement and geometry', () => {
    const groups = formatIfcProperties({
      expressID: 63,
      type: { Name: { value: 'тип' } },
      Name: { value: 'Кровля' },
      GlobalId: { value: 'abc' },
      Elevation: { value: 7.5 },
      Description: { value: '' },
      IsExternal: { value: false },
      OwnerHistory: { Name: { value: 'скрыто' } },
      Representation: { Name: { value: 'mesh' } },
      psets: [
        {
          Name: { value: 'Pset_Storey' },
          HasProperties: [
            { Name: { value: 'Reference' }, NominalValue: { value: { value: 'A-1' } } },
            { Name: { value: 'LoadBearing' }, NominalValue: { value: true } },
          ],
        },
        {
          Name: { value: 'Qto_Storey' },
          Quantities: [
            { Name: { value: 'Height' }, LengthValue: { value: 3 } },
            { Name: { value: 'Area' }, AreaValue: { value: 0.0025000000000000005 } },
          ],
        },
      ],
      mats: [{ Material: { Name: { value: 'Бетон' } } }],
    })

    expect(groups.map((group) => group.title)).toEqual([
      'Кровля',
      'Pset_Storey',
      'Qto_Storey',
      'Материалы',
    ])
    expect(groups[0].lines).toEqual([
      { label: 'expressID', value: '63' },
      { label: 'Отметка', value: '7.5' },
      { label: 'GlobalId', value: 'abc' },
      { label: 'IsExternal', value: 'Нет' },
    ])
    expect(groups[1].lines).toEqual([
      { label: 'Reference', value: 'A-1' },
      { label: 'LoadBearing', value: 'Да' },
    ])
    expect(groups[2].lines).toEqual([
      { label: 'Height', value: '3' },
      { label: 'Area', value: '0.0025' },
    ])
    expect(groups[3].lines).toEqual([{ label: 'Наименование', value: 'Бетон' }])
    expect(JSON.stringify(groups)).not.toContain('скрыто')
    expect(JSON.stringify(groups)).not.toContain('mesh')
    expect(JSON.stringify(groups)).not.toContain('тип')
  })
})
