import fontJSON from '@/features/ifc-viewing/navigation-cube/droid_sans_regular.typeface.json'
import { Font } from '@/features/ifc-viewing/navigation-cube/FontLoader'

const FACE_LABELS = ['Фасад', 'Сверху', 'Слева', 'Справа', 'Снизу', 'Торец']

describe('nav cube font', () => {
  it('keeps the face-label glyphs and the missing-character fallback', () => {
    const used = [...new Set([...FACE_LABELS.join(''), '?'])].sort()
    expect(Object.keys(fontJSON.glyphs).sort()).toEqual(used)
  })

  it('builds geometry for every face label', () => {
    const font = new Font(fontJSON)
    for (const label of FACE_LABELS) {
      expect(font.generateShapes(label, 24).length).toBeGreaterThan(0)
    }
  })
})
