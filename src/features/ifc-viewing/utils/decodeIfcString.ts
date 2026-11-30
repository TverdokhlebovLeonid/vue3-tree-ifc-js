const ENCODED_PAGE = /\\X([24])\\([0-9A-Fa-f]*)\\X0\\/gi

export type IfcValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | IfcValue[]
  | { [key: string]: IfcValue }

export const decodeIfcString = (value: string): string =>
  value.replace(ENCODED_PAGE, (_match, page: string, hex: string) => {
    const width = page === '2' ? 4 : 8
    let text = ''
    for (let index = 0; index + width <= hex.length; index += width) {
      const code = Number.parseInt(hex.slice(index, index + width), 16)
      text += width === 4 ? String.fromCharCode(code) : String.fromCodePoint(code)
    }
    return text
  })

export const decodeIfcValues = (
  value: unknown,
  seen = new WeakMap<object, IfcValue>(),
): IfcValue => {
  if (typeof value === 'string') return decodeIfcString(value)
  if (!value || typeof value !== 'object') return value as IfcValue
  const decoded = seen.get(value)
  if (decoded !== undefined) return decoded
  if (Array.isArray(value)) {
    const copy: IfcValue[] = []
    seen.set(value, copy)
    value.forEach((item) => copy.push(decodeIfcValues(item, seen)))
    return copy
  }
  const record: { [key: string]: IfcValue } = {}
  seen.set(value, record)
  for (const [key, item] of Object.entries(value)) record[key] = decodeIfcValues(item, seen)
  return record
}
