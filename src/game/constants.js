export const GAME_STATES = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  GAME_OVER: 'GAME_OVER',
}

export const POWER_TYPES = ['shield', 'doubleJump', 'float', 'highJump']
export const POWER_DURATIONS = {
  shield: 5,
  doubleJump: 7,
  float: 6,
  highJump: 6,
}
export const POWER_TIMER_CAP = 12
export const POWER_FIRST_SPAWN_SCORES = {
  shield: 105,
  doubleJump: 105,
  float: 105,
  highJump: 105,
}
export const HOLD_WINDOW = 0.19
export const JUMP_BUFFER_DURATION = 0.12
export const PLAYER_X = 132
export const BOT_SIZE = 64
export const JUMP_IMPULSE = -480
export const DOUBLE_JUMP_IMPULSE = -520
export const HIGH_JUMP_IMPULSE = -680
export const GRAVITY = 1700
export const HOLD_LIFT = 900
export const FLOAT_GRAVITY_SCALE = 0.44
export const FLOAT_MAX_FALL_SPEED = 165
export const FLOAT_VELOCITY_DAMPING = 7
export const DOUBLE_JUMP_COLOR = '#f6a257'
export const GROUND_OBSTACLE_HEIGHTS = {
  low: [24, 38],
  tall: [58, 72],
}
export const GROUND_OBSTACLE_WIDTHS = [36, 76]
export const SPAWN_GAP_DISTANCE = {
  early: [420, 500],
  late: [350, 420],
}
export const DIFFICULTY = {
  baseSpeed: 330,
  maxSpeed: 650,
  accelerationRate: 0.0048,
  pacingDistance: 300,
  minimumSafeGapSeconds: 0.68,
}

export const COLORS = {
  ink: '#211b22',
  rust: '#d66c45',
  sand: '#edaa6c',
  cream: '#fff3df',
  teal: '#76e4cf',
  gold: '#ffc765',
  skyTop: '#f5b77e',
  skyBottom: '#e98968',
}

export const MARS_TONES = {
  skyDeep: '#86463f',
  skyRust: '#aa5145',
  skyTerracotta: '#ca6b4d',
  skyAmber: '#e99568',
  horizonHaze: '#f1c49a',
  sun: '#fff0c6',
  farMesa: '#cc8876',
  farLight: '#dda08a',
  farShade: '#b97365',
  midMesa: '#a65b4d',
  midLight: '#c87a5d',
  midShade: '#77423d',
  soilTop: '#bb7055',
  soilBase: '#985046',
  soilDark: '#713d3b',
  soilBand: '#d58a66',
  rockBase: '#755044',
  rockLight: '#bd8060',
  rockShadow: '#493838',
  scrapBase: '#515c5b',
  scrapLight: '#d0a47b',
  rust: '#b7664d',
}

export const GRAIN_TILE_SIZE = 96
