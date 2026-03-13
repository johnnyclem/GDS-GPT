import { TILE_WIDTH, TILE_HEIGHT, TILE_DEPTH_FACTOR } from './constants'

export function cartToIso(x: number, y: number): { x: number; y: number } {
  return {
    x: (x - y) * (TILE_WIDTH / 2),
    y: (x + y) * (TILE_HEIGHT / 2),
  }
}

export function isoToCart(isoX: number, isoY: number): { x: number; y: number } {
  const halfW = TILE_WIDTH / 2
  const halfH = TILE_HEIGHT / 2
  return {
    x: (isoX / halfW + isoY / halfH) / 2,
    y: (isoY / halfH - isoX / halfW) / 2,
  }
}

export function getTileDepth(col: number, row: number, layerOffset: number = 0): number {
  return (col + row) * TILE_DEPTH_FACTOR + layerOffset
}

export function getDeskPosition(
  index: number,
  cols: number,
  _rows?: number,
  padding: number = 1
): { col: number; row: number } {
  const desksPerRow = Math.floor((cols - padding * 2) / 2)
  const maxDesksPerRow = Math.max(desksPerRow, 1)
  const row = Math.floor(index / maxDesksPerRow)
  const colInRow = index % maxDesksPerRow
  
  const col = padding + colInRow * 2 + (row % 2 === 0 ? 0 : 1)
  const rowPos = padding + row
  
  return { col, row: rowPos }
}

export function worldToScreen(
  col: number,
  row: number,
  offsetX: number = 0,
  offsetY: number = 0
): { x: number; y: number } {
  const iso = cartToIso(col, row)
  return {
    x: iso.x + offsetX,
    y: iso.y + offsetY,
  }
}

export function screenToWorld(
  screenX: number,
  screenY: number,
  offsetX: number = 0,
  offsetY: number = 0
): { col: number; row: number } {
  const isoX = screenX - offsetX
  const isoY = screenY - offsetY
  const cart = isoToCart(isoX, isoY)
  return {
    col: Math.round(cart.x),
    row: Math.round(cart.y),
  }
}
