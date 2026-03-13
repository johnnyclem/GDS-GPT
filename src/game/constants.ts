export const TILE_WIDTH = 64
export const TILE_HEIGHT = 32
export const TILE_DEPTH_FACTOR = 16

export const GRID_PADDING = 2

export const OFFICE_COLORS = {
  floor: 0x2a2a3a,
  floorHighlight: 0x353545,
  floorShadow: 0x1f1f2f,
  floorAccent: 0x3a3a4a,
  desk: 0x5c4033,
  deskHighlight: 0x7a5a43,
  deskShadow: 0x3d2a1f,
  monitor: 0x1a1a2e,
  monitorGlow: 0x00ffaa,
  monitorOff: 0x0a0a1e,
  chair: 0x2d2d3d,
  chairSeat: 0x4a4a5a,
  whiteboard: 0xf5f5f0,
  whiteboardFrame: 0x8b7355,
  plant: 0x228b22,
  plantPot: 0x8b4513,
  coffee: 0x6f4e37,
  coffeeLight: 0xd2b48c,
  wall: 0x4a4a5a,
  wallHighlight: 0x5a5a6a,
}

export const WORKER_COLORS = {
  developer: 0x4a9eff,
  designer: 0xff6b9d,
  producer: 0x50c878,
  ai: 0x00ffff,
}

export const EMOTION_COLORS = {
  happy: 0x50c878,
  stressed: 0xff6b6b,
  neutral: 0xaaaaaa,
  excited: 0xffd700,
}

export const ANIMATION_SPEEDS = {
  walk: 200,
  idle: 1000,
  work: 150,
  wanderMin: 3000,
  wanderMax: 8000,
}

export const OFFICE_SIZES = {
  small: { cols: 8, rows: 8, maxStaff: 4 },
  medium: { cols: 10, rows: 8, maxStaff: 8 },
  large: { cols: 12, rows: 10, maxStaff: 12 },
  xlarge: { cols: 14, rows: 12, maxStaff: 20 },
}

export function getOfficeSizeForStaff(staffCount: number) {
  if (staffCount <= 4) return OFFICE_SIZES.small
  if (staffCount <= 8) return OFFICE_SIZES.medium
  if (staffCount <= 12) return OFFICE_SIZES.large
  return OFFICE_SIZES.xlarge
}

export const FURNITURE = {
  desk: { width: 2, height: 1 },
  whiteboard: { width: 3, height: 0.5 },
  plant: { width: 1, height: 1 },
  coffee: { width: 1.5, height: 1 },
}
