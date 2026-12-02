import {
  DIFFICULTY,
  GROUND_OBSTACLE_HEIGHTS,
  GROUND_OBSTACLE_WIDTHS,
  MARS_TONES,
  POWER_FIRST_SPAWN_SCORES,
  POWER_TYPES,
  SPAWN_GAP_DISTANCE,
} from './constants.js'

export class ObstacleField {
  constructor() {
    this.items = []
    this.reset()
  }

  reset() {
    this.items = []
    this.spawnIn = 0.92 + Math.random() * 0.5
    this.nextPowerAt = { ...POWER_FIRST_SPAWN_SCORES }
    this.lastKind = null
    this.kindStreak = 0
    this.lastVariant = null
    this.variantStreak = 0
    this.lastHeightClass = null
    this.heightStreak = 0
  }

  rebaseGround(delta, groundY) {
    for (const item of this.items) {
      item.groundY = groundY
      if (item.kind === 'ground') item.y = groundY
      else item.y += delta
    }
  }

  update(dt, width, groundY, speed, score) {
    this.spawnIn -= dt
    if (this.spawnIn <= 0) {
      const difficulty = smoothStep(Math.min(score / DIFFICULTY.pacingDistance, 1))
      const pattern = this.createPattern(groundY, speed, score, difficulty)
      this.applyVariety(pattern, groundY, difficulty)
      let patternEnd = 0
      for (const obstacle of pattern) {
        patternEnd = Math.max(patternEnd, obstacle.offset)
        this.items.push({
          ...obstacle,
          x: width + Math.max(obstacle.width || 0, obstacle.size || 0) / 2 + obstacle.offset,
          groundY,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() * 2 - 1) * (POWER_TYPES.includes(obstacle.kind) ? 1 : 2.2),
        })
      }

      const duePowers = POWER_TYPES.filter((type) => score >= this.nextPowerAt[type])
      if (duePowers.length > 0) {
        const kind = duePowers[Math.floor(Math.random() * duePowers.length)]
        const offset = patternEnd + speed * (0.18 + Math.random() * 0.16)
        const size = 22
        this.items.push({
          kind,
          x: width + size + offset,
          y: groundY - 118 - Math.random() * 35,
          size,
          offset,
          groundY,
          rotation: Math.random() * Math.PI,
          spin: 0.8,
          variant: 0,
        })
        this.nextPowerAt[kind] = score + 190 + Math.random() * 100
      }

      const [earlyMin, earlyMax] = SPAWN_GAP_DISTANCE.early
      const [lateMin, lateMax] = SPAWN_GAP_DISTANCE.late
      const recoveryMin = lerp(earlyMin, lateMin, difficulty)
      const recoveryMax = lerp(earlyMax, lateMax, difficulty)
      const randomGap = recoveryMin + Math.random() * (recoveryMax - recoveryMin)
      const recoveryDistance = Math.max(
        randomGap,
        speed * DIFFICULTY.minimumSafeGapSeconds,
      )
      this.spawnIn = (patternEnd + recoveryDistance) / speed
    }

    for (const item of this.items) {
      item.x -= speed * dt
      item.rotation += item.spin * dt
      if (POWER_TYPES.includes(item.kind)) {
        item.y += Math.sin(item.rotation * 2) * 0.12
      }
    }
    this.items = this.items.filter((item) => item.x + (item.width || item.size) > -40)
  }

  createPattern(groundY, speed, score, difficulty) {
    const roll = Math.random()
    if (score < 65) {
      return [roll < 0.78
        ? this.createGround(groundY, difficulty)
        : this.createAir(groundY)]
    }

    if (difficulty < 0.78) {
      if (roll < 0.43) {
        return this.createGroundThenAir(groundY, speed, difficulty)
      }
      if (roll < 0.82) return [this.createGround(groundY, difficulty)]
      return [this.createAir(groundY)]
    }

    if (roll < 0.3) {
      const first = this.createGround(groundY, difficulty, true)
      const second = this.createGround(groundY, difficulty, true)
      second.offset = 142 + Math.random() * 38
      return [first, second]
    }
    if (roll < 0.68) return this.createGroundThenAir(groundY, speed, difficulty)
    if (roll < 0.86) return [this.createGround(groundY, difficulty)]
    return [this.createAir(groundY)]
  }

  createGroundThenAir(groundY, speed, difficulty) {
    const ground = this.createGround(groundY, difficulty)
    const air = this.createAir(groundY, Math.random() < 0.64)
    air.offset = Math.max(300, speed * (0.84 - difficulty * 0.1))
    return [ground, air]
  }

  createGround(groundY, difficulty, lowOnly = false) {
    const tallChance = lowOnly ? 0 : 0.08 + difficulty * 0.35
    const tall = Math.random() < tallChance
    const width = GROUND_OBSTACLE_WIDTHS[0]
      + Math.random() * (GROUND_OBSTACLE_WIDTHS[1] - GROUND_OBSTACLE_WIDTHS[0])
    return {
      kind: 'ground',
      width,
      heightClass: tall ? 'tall' : 'low',
      height: this.randomGroundHeight(tall ? 'tall' : 'low'),
      y: groundY,
      offset: 0,
      variant: Math.floor(Math.random() * 3),
    }
  }

  createAir(groundY, low = Math.random() < 0.58) {
    const size = 25 + Math.random() * 15
    return {
      kind: 'air',
      size,
      y: low
        ? groundY - 78 - Math.random() * 16
        : groundY - 127 - Math.random() * 31,
      heightClass: low ? 'low' : 'high',
      offset: 0,
      variant: Math.floor(Math.random() * 3),
    }
  }

  randomGroundHeight(heightClass) {
    const [minHeight, maxHeight] = GROUND_OBSTACLE_HEIGHTS[heightClass]
    return minHeight + Math.random() * (maxHeight - minHeight)
  }

  applyVariety(pattern, groundY, difficulty) {
    for (let index = 0; index < pattern.length; index += 1) {
      let obstacle = pattern[index]
      if (obstacle.kind === this.lastKind && this.kindStreak >= 3) {
        const replacement = obstacle.kind === 'ground'
          ? this.createAir(groundY)
          : this.createGround(groundY, difficulty)
        obstacle = { ...replacement, offset: obstacle.offset }
      }

      const variantKey = `${obstacle.kind}-${obstacle.variant}`
      if (variantKey === this.lastVariant && this.variantStreak >= 3) {
        obstacle.variant = (obstacle.variant + 1 + Math.floor(Math.random() * 2)) % 3
      }

      if (obstacle.heightClass === this.lastHeightClass && this.heightStreak >= 3) {
        if (obstacle.kind === 'ground') {
          obstacle.heightClass = this.lastHeightClass === 'tall' ? 'low' : 'tall'
          obstacle.height = this.randomGroundHeight(obstacle.heightClass)
        } else {
          obstacle.heightClass = this.lastHeightClass === 'high' ? 'low' : 'high'
          const low = obstacle.heightClass === 'low'
          obstacle.y = low
            ? groundY - 78 - Math.random() * 16
            : groundY - 127 - Math.random() * 31
        }
      }

      pattern[index] = obstacle
      this.updateStreaks(obstacle)
    }
  }

  updateStreaks(obstacle) {
    this.kindStreak = obstacle.kind === this.lastKind ? this.kindStreak + 1 : 1
    this.lastKind = obstacle.kind

    const variantKey = `${obstacle.kind}-${obstacle.variant}`
    this.variantStreak = variantKey === this.lastVariant ? this.variantStreak + 1 : 1
    this.lastVariant = variantKey

    this.heightStreak = obstacle.heightClass === this.lastHeightClass ? this.heightStreak + 1 : 1
    this.lastHeightClass = obstacle.heightClass
  }

  draw(ctx, time) {
    for (const item of this.items) {
      if (item.kind === 'ground') {
        drawGroundObstacle(ctx, item)
        continue
      }

      if (item.kind === 'air') drawDebrisTrail(ctx, item, time)
      ctx.save()
      ctx.translate(item.x, item.y)
      ctx.rotate(item.rotation)
      if (item.kind === 'shield') {
        ctx.shadowColor = 'rgba(95, 247, 218, 0.72)'
        ctx.shadowBlur = 20
        ctx.fillStyle = '#73ead2'
        ctx.beginPath()
        ctx.arc(0, 0, item.size * (1 + Math.sin(time * 7) * 0.04), 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.strokeStyle = '#f1fff0'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(0, 0, item.size * 0.63, 0, Math.PI * 2)
        ctx.stroke()
        ctx.fillStyle = '#fff8d8'
        ctx.beginPath()
        ctx.arc(-4, -5, 4, 0, Math.PI * 2)
        ctx.fill()
      } else if (item.kind === 'doubleJump') {
        drawDoubleJumpCore(ctx, item)
      } else if (item.kind === 'float') {
        drawFloatCore(ctx, item, time)
      } else if (item.kind === 'highJump') {
        drawHighJumpCore(ctx, item, time)
      } else {
        drawDebris(ctx, item)
      }
      ctx.restore()
    }
  }

  collide(playerX, playerY, playerSize, onCore, shielded) {
    const player = {
      left: playerX + 14,
      right: playerX + playerSize - 11,
      top: playerY + 11,
      bottom: playerY + playerSize - 6,
    }

    for (let index = this.items.length - 1; index >= 0; index -= 1) {
      const item = this.items[index]
      let collision = false
      if (item.kind === 'ground') {
        const hazard = {
          left: item.x - item.width * 0.4,
          right: item.x + item.width * 0.4,
          top: item.groundY - item.height * 0.82,
          bottom: item.groundY,
        }
        collision = overlaps(player, hazard)
      } else {
        const isPickup = POWER_TYPES.includes(item.kind)
        const radius = isPickup ? item.size + 5 : item.size * 0.59
        const hazard = {
          left: item.x - radius,
          right: item.x + radius,
          top: item.y - radius,
          bottom: item.y + radius,
        }
        collision = overlaps(player, hazard)
      }
      if (!collision) continue

      if (POWER_TYPES.includes(item.kind)) {
        this.items.splice(index, 1)
        onCore(item.kind)
      } else if (shielded) {
        this.items.splice(index, 1)
      } else {
        return true
      }
    }
    return false
  }
}

function drawGroundObstacle(ctx, item) {
  const { width, height, groundY } = item
  ctx.save()
  ctx.translate(item.x, groundY)
  ctx.fillStyle = 'rgba(75, 39, 36, 0.2)'
  ctx.beginPath()
  ctx.ellipse(0, 1, width * 0.55, 5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(56, 35, 36, 0.25)'
  ctx.beginPath()
  ctx.ellipse(0, 2, width * 0.34, 2.5, 0, 0, Math.PI * 2)
  ctx.fill()

  if (item.variant === 0) {
    ctx.fillStyle = MARS_TONES.rockBase
    ctx.beginPath()
    ctx.moveTo(-width * 0.48, 0)
    ctx.lineTo(-width * 0.42, -height * 0.48)
    ctx.lineTo(-width * 0.18, -height * 0.74)
    ctx.lineTo(width * 0.02, -height)
    ctx.lineTo(width * 0.19, -height * 0.72)
    ctx.lineTo(width * 0.41, -height * 0.83)
    ctx.lineTo(width * 0.5, 0)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = MARS_TONES.rockShadow
    ctx.lineWidth = 1.4
    ctx.stroke()
    ctx.fillStyle = MARS_TONES.rockLight
    ctx.beginPath()
    ctx.moveTo(-width * 0.42, -height * 0.48)
    ctx.lineTo(-width * 0.18, -height * 0.74)
    ctx.lineTo(width * 0.02, -height)
    ctx.lineTo(width * 0.19, -height * 0.72)
    ctx.lineTo(width * 0.06, -height * 0.52)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = MARS_TONES.rockShadow
    ctx.beginPath()
    ctx.moveTo(width * 0.02, -height)
    ctx.lineTo(width * 0.41, -height * 0.83)
    ctx.lineTo(width * 0.5, 0)
    ctx.lineTo(width * 0.18, 0)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(237, 177, 130, 0.8)'
    ctx.lineWidth = 1.6
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-width * 0.4, -height * 0.49)
    ctx.lineTo(-width * 0.18, -height * 0.74)
    ctx.lineTo(width * 0.01, -height * 0.98)
    ctx.moveTo(-width * 0.12, -height * 0.32)
    ctx.lineTo(-width * 0.02, -height * 0.48)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(55, 39, 38, 0.65)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(width * 0.2, -height * 0.44)
    ctx.lineTo(width * 0.12, -height * 0.24)
    ctx.lineTo(width * 0.22, -height * 0.11)
    ctx.stroke()
  } else if (item.variant === 1) {
    const spikes = Math.max(2, Math.floor(width / 22))
    const shardWidth = width / spikes
    ctx.fillStyle = MARS_TONES.scrapBase
    ctx.beginPath()
    ctx.moveTo(-width / 2, 0)
    for (let index = 0; index < spikes; index += 1) {
      const left = -width / 2 + index * shardWidth
      const tip = left + shardWidth * 0.5
      const spikeHeight = height * [0.78, 1, 0.68, 0.9][index % 4]
      ctx.lineTo(tip, -spikeHeight)
      ctx.lineTo(left + shardWidth, 0)
    }
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = MARS_TONES.scrapLight
    ctx.lineWidth = 1.7
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(-width * 0.36, -height * 0.12)
    ctx.lineTo(-width * 0.12, -height * 0.77)
    ctx.moveTo(width * 0.02, -height * 0.13)
    ctx.lineTo(width * 0.19, -height * 0.75)
    ctx.stroke()
  } else {
    ctx.save()
    ctx.rotate(-0.035)
    ctx.fillStyle = MARS_TONES.scrapBase
    ctx.beginPath()
    ctx.roundRect(-width * 0.48, -height * 0.68, width * 0.96, height * 0.68, [7, 7, 2, 2])
    ctx.fill()
    ctx.strokeStyle = 'rgba(37, 46, 47, 0.78)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = MARS_TONES.rust
    ctx.fillRect(-width * 0.39, -height * 0.48, width * 0.78, 4)
    ctx.fillStyle = 'rgba(211, 176, 139, 0.32)'
    ctx.fillRect(-width * 0.34, -height * 0.62, width * 0.3, height * 0.14)
    ctx.strokeStyle = MARS_TONES.scrapLight
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(-width * 0.43, -height * 0.64)
    ctx.lineTo(width * 0.38, -height * 0.64)
    ctx.stroke()
    ctx.fillStyle = '#e9c28d'
    for (const x of [-width * 0.35, width * 0.35]) {
      ctx.beginPath()
      ctx.arc(x, -height * 0.2, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }
  ctx.restore()
}

function drawDebrisTrail(ctx, item, time) {
  const size = item.size
  const flicker = 0.13 + (Math.sin(time * 9 + item.rotation) + 1) * 0.045
  ctx.save()
  ctx.strokeStyle = `rgba(255, 213, 165, ${flicker})`
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(item.x + size * 0.38, item.y - size * 0.2)
  ctx.quadraticCurveTo(
    item.x + size * 1.05,
    item.y - size * 0.28 + Math.sin(time * 4 + item.rotation) * 2,
    item.x + size * 1.8,
    item.y - size * 0.08,
  )
  ctx.moveTo(item.x + size * 0.42, item.y + size * 0.2)
  ctx.lineTo(item.x + size * 1.28, item.y + size * 0.34)
  ctx.stroke()
  ctx.restore()
}

function drawDoubleJumpCore(ctx, item) {
  const { size } = item
  ctx.shadowColor = 'rgba(255, 164, 83, 0.8)'
  ctx.shadowBlur = 20
  ctx.fillStyle = '#f6a257'
  ctx.beginPath()
  ctx.moveTo(0, -size)
  ctx.lineTo(size * 0.78, 0)
  ctx.lineTo(0, size)
  ctx.lineTo(-size * 0.78, 0)
  ctx.closePath()
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.strokeStyle = '#fff1cf'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-6, 3)
  ctx.lineTo(0, -5)
  ctx.lineTo(6, 3)
  ctx.moveTo(-6, 10)
  ctx.lineTo(0, 2)
  ctx.lineTo(6, 10)
  ctx.stroke()
}

function drawFloatCore(ctx, item, time) {
  const { size } = item
  ctx.shadowColor = 'rgba(107, 207, 240, 0.78)'
  ctx.shadowBlur = 20
  ctx.fillStyle = '#72cbe8'
  ctx.beginPath()
  ctx.arc(0, 0, size * (0.83 + Math.sin(time * 6) * 0.035), 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.strokeStyle = '#e5fbff'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(0, 0, size * 0.68, size * 0.32, -0.5, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = '#f2ffff'
  ctx.beginPath()
  ctx.arc(-4, -5, 3.5, 0, Math.PI * 2)
  ctx.fill()
}

function drawHighJumpCore(ctx, item, time) {
  const { size } = item
  ctx.save()
  ctx.rotate(Math.sin(time * 2.4) * 0.08)
  ctx.shadowColor = 'rgba(255, 207, 93, 0.8)'
  ctx.shadowBlur = 18
  ctx.fillStyle = '#ffd166'
  ctx.beginPath()
  for (let point = 0; point < 10; point += 1) {
    const angle = -Math.PI / 2 + point * Math.PI / 5
    const radius = size * (point % 2 === 0 ? 0.95 : 0.72)
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    if (point === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.strokeStyle = '#fff6da'
  ctx.lineWidth = 2.5
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(-6, 4)
  ctx.lineTo(0, -5)
  ctx.lineTo(6, 4)
  ctx.moveTo(0, -5)
  ctx.lineTo(0, 10)
  ctx.stroke()
  ctx.restore()
}

function drawDebris(ctx, item) {
  const s = item.size
  if (item.variant === 0) {
    ctx.fillStyle = MARS_TONES.scrapBase
    ctx.beginPath()
    ctx.moveTo(-s * 0.62, -s * 0.24)
    ctx.lineTo(-s * 0.25, -s * 0.52)
    ctx.lineTo(s * 0.42, -s * 0.47)
    ctx.lineTo(s * 0.62, -s * 0.12)
    ctx.lineTo(s * 0.41, s * 0.39)
    ctx.lineTo(-s * 0.45, s * 0.45)
    ctx.lineTo(-s * 0.65, s * 0.12)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(39, 47, 47, 0.9)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = MARS_TONES.rust
    ctx.beginPath()
    ctx.moveTo(-s * 0.25, -s * 0.38)
    ctx.lineTo(s * 0.38, -s * 0.34)
    ctx.lineTo(s * 0.11, -s * 0.05)
    ctx.lineTo(-s * 0.32, -s * 0.1)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = MARS_TONES.scrapLight
    ctx.lineWidth = 1.7
    ctx.beginPath()
    ctx.moveTo(-s * 0.62, -s * 0.24)
    ctx.lineTo(-s * 0.25, -s * 0.52)
    ctx.lineTo(s * 0.42, -s * 0.47)
    ctx.moveTo(-s * 0.42, s * 0.32)
    ctx.lineTo(s * 0.28, s * 0.26)
    ctx.stroke()
    ctx.fillStyle = '#f2d2a2'
    ctx.beginPath()
    ctx.arc(-s * 0.28, -s * 0.13, 1.8, 0, Math.PI * 2)
    ctx.arc(s * 0.34, s * 0.15, 1.8, 0, Math.PI * 2)
    ctx.fill()
  } else if (item.variant === 1) {
    ctx.fillStyle = MARS_TONES.rockBase
    ctx.beginPath()
    ctx.moveTo(-s * 0.58, -s * 0.12)
    ctx.lineTo(-s * 0.4, -s * 0.43)
    ctx.lineTo(-s * 0.03, -s * 0.57)
    ctx.lineTo(s * 0.28, -s * 0.43)
    ctx.lineTo(s * 0.56, -s * 0.17)
    ctx.lineTo(s * 0.47, s * 0.28)
    ctx.lineTo(s * 0.17, s * 0.47)
    ctx.lineTo(-s * 0.33, s * 0.43)
    ctx.lineTo(-s * 0.58, s * 0.15)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = MARS_TONES.rockShadow
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = MARS_TONES.rockLight
    ctx.beginPath()
    ctx.moveTo(-s * 0.4, -s * 0.43)
    ctx.lineTo(-s * 0.03, -s * 0.57)
    ctx.lineTo(s * 0.28, -s * 0.43)
    ctx.lineTo(s * 0.02, -s * 0.17)
    ctx.lineTo(-s * 0.31, -s * 0.18)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = MARS_TONES.rockShadow
    ctx.beginPath()
    ctx.moveTo(s * 0.28, -s * 0.43)
    ctx.lineTo(s * 0.56, -s * 0.17)
    ctx.lineTo(s * 0.47, s * 0.28)
    ctx.lineTo(s * 0.14, s * 0.1)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(236, 177, 127, 0.8)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(-s * 0.4, -s * 0.43)
    ctx.lineTo(-s * 0.03, -s * 0.57)
    ctx.lineTo(s * 0.28, -s * 0.43)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(57, 41, 39, 0.7)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(-s * 0.12, -s * 0.12)
    ctx.lineTo(-s * 0.02, s * 0.06)
    ctx.lineTo(-s * 0.15, s * 0.23)
    ctx.stroke()
  } else {
    ctx.lineCap = 'round'
    ctx.lineWidth = 8
    ctx.strokeStyle = MARS_TONES.rockShadow
    ctx.beginPath()
    ctx.moveTo(-s * 0.58, s * 0.34)
    ctx.lineTo(s * 0.36, -s * 0.4)
    ctx.stroke()
    ctx.lineWidth = 4.5
    ctx.strokeStyle = MARS_TONES.scrapBase
    ctx.beginPath()
    ctx.moveTo(-s * 0.58, s * 0.34)
    ctx.lineTo(s * 0.36, -s * 0.4)
    ctx.stroke()
    ctx.lineWidth = 1.4
    ctx.strokeStyle = MARS_TONES.scrapLight
    ctx.beginPath()
    ctx.moveTo(-s * 0.51, s * 0.26)
    ctx.lineTo(s * 0.31, -s * 0.38)
    ctx.stroke()
    ctx.fillStyle = MARS_TONES.rust
    ctx.fillRect(-s * 0.51, s * 0.19, 5, 4)
    ctx.fillRect(s * 0.24, -s * 0.46, 5, 4)
  }
}

function overlaps(first, second) {
  return first.left < second.right
    && first.right > second.left
    && first.top < second.bottom
    && first.bottom > second.top
}

function lerp(from, to, amount) {
  return from + (to - from) * amount
}

function smoothStep(value) {
  return value * value * (3 - 2 * value)
}
