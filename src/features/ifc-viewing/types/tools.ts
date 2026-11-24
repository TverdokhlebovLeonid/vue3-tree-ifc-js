import type { Component } from 'vue'

export type ISwitchChoice = Record<string, () => void>

export interface ITools {
  icon: Component
  popover: string
  name: string
  tool: string
}
