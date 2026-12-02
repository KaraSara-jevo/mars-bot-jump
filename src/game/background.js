import { GRAIN_TILE_SIZE, MARS_TONES } from './constants.js'

const WIND_DUST_COLORS = [
  'rgba(255, 221, 175, 0.14)',
  'rgba(255, 221, 175, 0.175)',
  'rgba(255, 221, 175, 0.21)',
]

export class MarsBackground {
  constructor() {
    this.offset = 0
    this.time = 0
    this.grainCanvas = createGrainCanvas()
    this.grainPattern = null
    this.paintCache = null
  }

  update(dt, speed) {
    this.time += dt
    this.offset += speed * dt
  }

  draw(ctx, width, height) {
    const groundY = height * 0.79
    if (!this.paintCache || this.paintCache.width !== width || this.paintCache.height !== height) {
      this.paintCache = createPaintCache(ctx, width, height, groundY)
      this.grainPattern = this.grainCanvas ? ctx.createPattern(this.grainCanvas, 'repeat') : null
    }

    ctx.fillStyle = this.paintCache.sky
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = this.paintCache.solarGlow
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = this.paintCache.horizonHaze
    ctx.fillRect(0, groundY * 0.38, width, groundY * 0.74)

    const sunX = width * 0.79
    const sunY = height * 0.19
    ctx.fillStyle = this.paintCache.sun
    ctx.beginPath()
    ctx.arc(sunX, sunY, Math.min(37, height * 0.085), 0, Math.PI * 2)
    ctx.fill()

    drawRidge(
      ctx,
      width,
      groundY * 0.89,
      this.offset * 0.075,
      height * 0.14,
      148,
      0.004,
      MARS_TONES.farMesa,
      MARS_TONES.farLight,
      MARS_TONES.farShade,
      0.72,
    )
    drawRidge(
      ctx,
      width,
      groundY * 0.98,
      this.offset * 0.18,
      height * 0.11,
      96,
      0.006,
      MARS_TONES.midMesa,
      MARS_TONES.midLight,
      MARS_TONES.midShade,
      0.96,
    )
    drawCraters(ctx, width, groundY, this.offset * 0.27)

    drawRegolith(ctx, width, height, groundY, this.offset)
    drawWindDust(ctx, width, groundY, this.offset, this.time)

    if (this.grainPattern) {
      ctx.save()
      ctx.globalAlpha = 0.34
      ctx.fillStyle = this.grainPattern
      ctx.fillRect(0, 0, width, height)
      ctx.restore()
    }
    return groundY + 20
  }
}

function createPaintCache(ctx, width, height, groundY) {
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, MARS_TONES.skyDeep)
  sky.addColorStop(0.24, MARS_TONES.skyRust)
  sky.addColorStop(0.51, MARS_TONES.skyTerracotta)
  sky.addColorStop(0.77, MARS_TONES.skyAmber)
  sky.addColorStop(1, MARS_TONES.horizonHaze)

  const sunX = width * 0.79
  const sunY = height * 0.19
  const glow = ctx.createRadialGradient(
    sunX,
    sunY,
    2,
    sunX,
    sunY,
    Math.max(width, height) * 0.58,
  )
  glow.addColorStop(0, 'rgba(255, 232, 183, 0.34)')
  glow.addColorStop(0.25, 'rgba(250, 186, 128, 0.19)')
  glow.addColorStop(1, 'rgba(239, 151, 105, 0)')

  const haze = ctx.createLinearGradient(0, groundY * 0.38, 0, groundY * 1.12)
  haze.addColorStop(0, 'rgba(247, 195, 152, 0)')
  haze.addColorStop(0.64, 'rgba(246, 194, 151, 0.15)')
  haze.addColorStop(1, 'rgba(248, 201, 158, 0.48)')
  return { width, height, sky, solarGlow: glow, horizonHaze: haze }
}

function createGrainCanvas() {
  const canvas = document.createElement('canvas')
  canvas.width = GRAIN_TILE_SIZE
  canvas.height = GRAIN_TILE_SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const image = ctx.createImageData(GRAIN_TILE_SIZE, GRAIN_TILE_SIZE)
  for (let index = 0; index < image.data.length; index += 4) {
    const value = 110 + Math.floor(Math.random() * 110)
    image.data[index] = value
    image.data[index + 1] = value
    image.data[index + 2] = value
    image.data[index + 3] = 38
  }
  ctx.putImageData(image, 0, 0)
  return canvas
}

function drawRidge(ctx, width, base, offset, amplitude, segment, frequency, fill, light, shade, opacity) {
  const ridgeY = (x) => {
    const worldX = x + offset
    return base
      - Math.sin(worldX * frequency) * amplitude * 0.54
      - Math.cos(worldX * frequency * 0.47) * amplitude * 0.27
      - Math.sin(worldX * frequency * 1.61) * amplitude * 0.12
  }

  ctx.save()
  ctx.globalAlpha = opacity
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.moveTo(-segment, base + amplitude)
  for (let x = -segment; x <= width + segment; x += segment / 2) {
    ctx.lineTo(x, ridgeY(x))
  }
  ctx.lineTo(width + segment, base + amplitude)
  ctx.closePath()
  ctx.fill()

  for (let x = -segment; x < width + segment; x += segment) {
    const leftY = ridgeY(x)
    const rightY = ridgeY(x + segment)
    const midX = x + segment * 0.5
    ctx.fillStyle = Math.sin((x + offset) * frequency) > 0 ? light : shade
    ctx.beginPath()
    ctx.moveTo(x, leftY)
    ctx.lineTo(midX, base + amplitude * 0.13)
    ctx.lineTo(x + segment, rightY)
    ctx.lineTo(x + segment, base + amplitude)
    ctx.lineTo(x, base + amplitude)
    ctx.closePath()
    ctx.fill()
  }

  if (opacity > 0.8) {
    ctx.strokeStyle = 'rgba(239, 169, 124, 0.36)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let x = -segment; x <= width + segment; x += segment / 2) {
      const y = ridgeY(x) - 1
      if (x === -segment) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  ctx.restore()
}

function drawCraters(ctx, width, groundY, offset) {
  const spacing = 224
  const first = Math.floor(offset / spacing)
  for (let index = first; index <= first + Math.ceil(width / spacing) + 1; index += 1) {
    const x = index * spacing - offset
    const radiusX = 25 + hash(index + 11) * 19
    const radiusY = 5 + hash(index + 29) * 4
    const y = groundY * (0.925 + hash(index + 43) * 0.035)
    ctx.fillStyle = 'rgba(87, 50, 47, 0.3)'
    ctx.beginPath()
    ctx.ellipse(x, y, radiusX, radiusY, -0.035, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(226, 151, 112, 0.48)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(x - 1, y - 2, radiusX * 0.98, radiusY * 0.92, -0.035, 0, Math.PI, true)
    ctx.stroke()
    ctx.fillStyle = 'rgba(224, 152, 113, 0.35)'
    ctx.beginPath()
    ctx.ellipse(x - radiusX * 0.42, y - radiusY * 0.28, radiusX * 0.2, 1.5, 0, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawRegolith(ctx, width, height, groundY, offset) {
  const trackY = groundY + 20
  ctx.fillStyle = MARS_TONES.soilTop
  ctx.beginPath()
  ctx.moveTo(0, groundY + 7)
  for (let x = 0; x <= width + 48; x += 48) {
    const y = groundY + 11
      + Math.sin((x + offset * 0.34) / 78) * 5
      + Math.cos((x - offset * 0.21) / 43) * 2
    ctx.lineTo(x, y)
  }
  ctx.lineTo(width, height)
  ctx.lineTo(0, height)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = MARS_TONES.soilBase
  ctx.beginPath()
  ctx.moveTo(0, groundY + 21)
  for (let x = 0; x <= width + 54; x += 54) {
    ctx.lineTo(x, groundY + 24 + Math.sin((x + offset * 0.56) / 67) * 5)
  }
  ctx.lineTo(width, height)
  ctx.lineTo(0, height)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = MARS_TONES.soilDark
  ctx.fillRect(0, trackY, width, height - trackY)
  ctx.fillStyle = '#d88963'
  ctx.fillRect(0, trackY - 1, width, 3)

  const strataOffset = offset * 0.62
  for (let band = 0; band < 5; band += 1) {
    const y = trackY + 12 + band * 12
    ctx.strokeStyle = band % 2 === 0
      ? 'rgba(219, 140, 101, 0.31)'
      : 'rgba(75, 43, 42, 0.2)'
    ctx.lineWidth = band % 2 === 0 ? 1.5 : 1
    ctx.beginPath()
    for (let x = -32; x <= width + 32; x += 32) {
      const curve = Math.sin((x + strataOffset + band * 57) / 97) * 2.5
      if (x === -32) ctx.moveTo(x, y + curve)
      else ctx.lineTo(x, y + curve)
    }
    ctx.stroke()
  }

  drawTrackMarks(ctx, width, trackY, offset)
  drawPebblesAndCracks(ctx, width, trackY, offset)
}

function drawTrackMarks(ctx, width, trackY, offset) {
  const stride = 91
  const first = Math.floor(offset / stride)
  for (let index = first; index <= first + Math.ceil(width / stride) + 1; index += 1) {
    const x = index * stride - offset
    ctx.fillStyle = 'rgba(255, 204, 148, 0.27)'
    ctx.fillRect(x, trackY + 16, 32, 2)
    ctx.fillStyle = 'rgba(54, 37, 39, 0.28)'
    ctx.fillRect(x + 13, trackY + 40 + (index % 2) * 9, 4, 2)
  }
}

function drawPebblesAndCracks(ctx, width, trackY, offset) {
  const stride = 42
  const first = Math.floor(offset / stride)
  for (let index = first; index <= first + Math.ceil(width / stride) + 1; index += 1) {
    const x = index * stride - offset
    const y = trackY + 9 + hash(index + 71) * 72
    const radius = 0.8 + hash(index + 89) * 1.8
    ctx.fillStyle = 'rgba(61, 39, 39, 0.4)'
    ctx.beginPath()
    ctx.ellipse(x, y + 1, radius * 1.4, radius * 0.7, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(238, 167, 119, 0.43)'
    ctx.beginPath()
    ctx.arc(x - 0.5, y, radius * 0.65, 0, Math.PI * 2)
    ctx.fill()
  }

  const crackStride = 276
  const crackOffset = offset * 0.83
  const firstCrack = Math.floor(crackOffset / crackStride)
  for (let index = firstCrack; index <= firstCrack + Math.ceil(width / crackStride) + 1; index += 1) {
    const x = index * crackStride - crackOffset
    const y = trackY + 28 + hash(index + 131) * 35
    ctx.strokeStyle = 'rgba(58, 38, 39, 0.46)'
    ctx.lineWidth = 1.3
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 6, y + 3)
    ctx.lineTo(x + 10, y - 1)
    ctx.lineTo(x + 18, y + 4)
    ctx.stroke()
  }
}

function drawWindDust(ctx, width, groundY, offset, time) {
  for (let index = 0; index < 11; index += 1) {
    const drift = 0.27 + (index % 4) * 0.055
    const x = wrap(width + index * 149 - offset * drift, width + 80) - 35
    const y = groundY + 5 + (index % 4) * 14 + Math.sin(time * 2.3 + index) * 2.5
    const length = 11 + (index % 4) * 6
    ctx.strokeStyle = WIND_DUST_COLORS[index % WIND_DUST_COLORS.length]
    ctx.lineWidth = index % 3 === 0 ? 2 : 1
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + length * 0.5, y - 2, x + length, y)
    ctx.stroke()
  }
}

function hash(value) {
  const result = Math.sin(value * 127.1) * 43758.5453
  return result - Math.floor(result)
}

function wrap(value, period) {
  return ((value % period) + period) % period
}
