import type { IfcViewerAPI } from 'web-ifc-viewer'

export type IIfcViewerAPI = IfcViewerAPI

export interface ILevelVisibility {
  customID: string
  visible: boolean
}

export interface ILevelHighlight {
  ids: number[]
  expressID: number | null
}

export interface IModelElement {
  expressID: number
  type: string
  children: IModelElement[]
}

export interface IModelLevel {
  ids: number[]
  visible: boolean
  customID: string
  type?: string
  children?: IModelElement[]
  expressID: number
}

export type IDictionaryIfcViewing = Record<string, string>

export interface IModelCoordinates {
  x: number | null
  y: number | null
  z: number | null
}
