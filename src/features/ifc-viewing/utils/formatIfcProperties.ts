import type { IfcValue } from '@/features/ifc-viewing/utils/decodeIfcString'

export type PropertyLine = {
  label: string
  value: string
}

export type PropertyGroup = {
  title: string
  lines: PropertyLine[]
}

const SKIPPED_KEYS = new Set([
  'type',
  'OwnerHistory',
  'ObjectPlacement',
  'Representation',
  'psets',
  'mats',
])

const FIELD_ORDER = [
  'expressID',
  'LongName',
  'Description',
  'ObjectType',
  'Tag',
  'PredefinedType',
  'CompositionType',
  'Elevation',
  'GlobalId',
]

const LABELS: Record<string, string> = {
  expressID: 'expressID',
  Name: 'Наименование',
  LongName: 'Полное имя',
  Description: 'Описание',
  ObjectType: 'Тип объекта',
  Tag: 'Марка',
  PredefinedType: 'Предопределённый тип',
  CompositionType: 'Композиция',
  Elevation: 'Отметка',
  GlobalId: 'GlobalId',
}

const isRecord = (value: IfcValue): value is Record<string, IfcValue> =>
  !!value && typeof value === 'object' && !Array.isArray(value)

const formatNumber = (value: number): string => String(Math.round(value * 1e6) / 1e6)

const readText = (value: IfcValue, depth = 0): string | null => {
  if (typeof value === 'string') {
    const text = value.trim()
    return text ? text : null
  }
  if (typeof value === 'number' && Number.isFinite(value)) return formatNumber(value)
  if (typeof value === 'boolean') return value ? 'Да' : 'Нет'
  if (depth >= 3 || !isRecord(value) || !('value' in value)) return null
  return readText(value.value, depth + 1)
}

const readList = (value: IfcValue): string | null => {
  if (!Array.isArray(value)) return readText(value)
  const parts = value.map((item) => readText(item)).filter((item): item is string => item != null)
  return parts.length ? parts.join(', ') : null
}

const readBound = (item: Record<string, IfcValue>): string | null => {
  const lower = readText(item.LowerBoundValue)
  const upper = readText(item.UpperBoundValue)
  if (lower && upper) return `${lower} – ${upper}`
  return lower ?? upper
}

const attributeLines = (record: Record<string, IfcValue>): PropertyLine[] => {
  const keys = Object.keys(record).filter((key) => key !== 'Name' && !SKIPPED_KEYS.has(key))
  const rest = keys
    .filter((key) => !FIELD_ORDER.includes(key))
    .sort((left, right) => left.localeCompare(right))
  const ordered = [...FIELD_ORDER.filter((key) => keys.includes(key)), ...rest]
  const lines: PropertyLine[] = []
  for (const key of ordered) {
    const text = readList(record[key])
    if (!text) continue
    lines.push({ label: LABELS[key] ?? key, value: text })
  }
  return lines
}

const propertyLine = (item: IfcValue): PropertyLine | null => {
  if (!isRecord(item)) return null
  const label = readText(item.Name)
  if (!label) return null
  const value =
    readList(item.NominalValue) ??
    readBound(item) ??
    readList(item.EnumerationValues) ??
    readList(item.ListValues) ??
    readText(item.LengthValue) ??
    readText(item.AreaValue) ??
    readText(item.VolumeValue) ??
    readText(item.CountValue) ??
    readText(item.WeightValue) ??
    readText(item.TimeValue)
  if (!value) return null
  return { label, value }
}

const asList = (value: IfcValue): IfcValue[] => {
  if (Array.isArray(value)) return value
  if (isRecord(value)) return [value]
  return []
}

const propertySets = (value: IfcValue): PropertyGroup[] => {
  const groups: PropertyGroup[] = []
  for (const set of asList(value)) {
    if (!isRecord(set)) continue
    const source = Array.isArray(set.HasProperties)
      ? set.HasProperties
      : Array.isArray(set.Quantities)
        ? set.Quantities
        : []
    const lines = source
      .map((item) => propertyLine(item))
      .filter((line): line is PropertyLine => line != null)
    if (!lines.length) continue
    groups.push({ title: readText(set.Name) ?? 'Набор свойств', lines })
  }
  return groups
}

const MATERIAL_KEYS = ['Materials', 'Material', 'MaterialLayers', 'ForLayerSet'] as const

const materialNames = (value: IfcValue, seen = new WeakSet<object>()): string[] => {
  if (Array.isArray(value)) return value.flatMap((item) => materialNames(item, seen))
  if (!isRecord(value) || seen.has(value)) return []
  seen.add(value)
  const names: string[] = []
  const own = readText(value.Name)
  if (own) names.push(own)
  for (const key of MATERIAL_KEYS) names.push(...materialNames(value[key], seen))
  return names
}

export const formatIfcProperties = (properties: IfcValue | null | undefined): PropertyGroup[] => {
  if (!isRecord(properties)) return []
  const lines = attributeLines(properties)
  const groups: PropertyGroup[] = []
  const title = readText(properties.Name) ?? 'Элемент'
  if (lines.length || readText(properties.Name)) groups.push({ title, lines })
  groups.push(...propertySets(properties.psets))
  const materials = materialNames(properties.mats)
  if (materials.length) {
    groups.push({
      title: 'Материалы',
      lines: materials.map((name) => ({ label: 'Наименование', value: name })),
    })
  }
  return groups
}
