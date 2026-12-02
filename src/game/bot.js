import {
  BOT_SIZE,
  COLORS,
  DOUBLE_JUMP_COLOR,
  DOUBLE_JUMP_IMPULSE,
  FLOAT_GRAVITY_SCALE,
  FLOAT_MAX_FALL_SPEED,
  FLOAT_VELOCITY_DAMPING,
  GRAVITY,
  HIGH_JUMP_IMPULSE,
  HOLD_LIFT,
  HOLD_WINDOW,
  JUMP_BUFFER_DURATION,
  JUMP_IMPULSE,
  POWER_DURATIONS,
  POWER_TIMER_CAP,
  POWER_TYPES,
} from './constants.js'

export class MarsBot {
  constructor() {
    this.reset(0)
  }

  reset(groundY) {
    this.y = groundY - BOT_SIZE
    this.velocityY = 0
    this.groundY = groundY
    this.holding = false
    this.jumpHeld = false
    this.jumpBufferLeft = 0
    this.jumpTriggeredThisFrame = false
    this.holdTime = 0
    this.rotation = 0
    this.powers = createPowerState()
    this.hasDoubleJumpUsed = false
    this.thrustBurst = 0
  }

  jump() {
    this.jumpHeld = true
    const grounded = this.y >= this.groundY - BOT_SIZE - 1
    if (grounded) {
      this.startGroundJump()
      return 'ground'
    }
    if (!this.isPowerActive('doubleJump') || this.hasDoubleJumpUsed) {
      this.jumpBufferLeft = JUMP_BUFFER_DURATION
      return 'buffered'
    }

    this.velocityY = DOUBLE_JUMP_IMPULSE
    this.hasDoubleJumpUsed = true
    this.thrustBurst = 0.24
    this.beginJump()
    return 'double'
  }

  startGroundJump() {
    this.velocityY = this.isPowerActive('highJump') ? HIGH_JUMP_IMPULSE : JUMP_IMPULSE
    this.hasDoubleJumpUsed = false
    this.jumpBufferLeft = 0
    this.beginJump()
  }

  beginJump() {
    this.holding = this.jumpHeld
    this.holdTime = 0
    this.jumpBufferLeft = 0
  }

  activatePower(type) {
    const duration = POWER_DURATIONS[type]
    if (!duration) throw new RangeError(`Unknown power-up type: ${type}`)
    this.powers[type] = Math.min(
      POWER_TIMER_CAP,
      Math.max(0, this.powers[type]) + duration,
    )
    if (type === 'doubleJump') this.hasDoubleJumpUsed = false
  }

  isPowerActive(type) {
    return this.powers[type] > 0
  }

  release() {
    this.jumpHeld = false
    this.holding = false
  }

  update(dt) {
    this.jumpTriggeredThisFrame = false
    const wasAirborne = this.y < this.groundY - BOT_SIZE - 1
    const bufferedJump = this.jumpBufferLeft > 0
    this.jumpBufferLeft = Math.max(0, this.jumpBufferLeft - dt)
    for (const type of POWER_TYPES) {
      this.powers[type] = Math.max(0, this.powers[type] - dt)
    }
    this.thrustBurst = Math.max(0, this.thrustBurst - dt)
    if (this.holding && this.holdTime < HOLD_WINDOW) {
      this.velocityY -= HOLD_LIFT * dt
      this.holdTime += dt
    }
    const floating = this.isPowerActive('float') && this.velocityY > 0
    this.velocityY += GRAVITY * (floating ? FLOAT_GRAVITY_SCALE : 1) * dt
    if (floating && this.velocityY > FLOAT_MAX_FALL_SPEED) {
      const excess = this.velocityY - FLOAT_MAX_FALL_SPEED
      this.velocityY = FLOAT_MAX_FALL_SPEED + excess * Math.exp(-FLOAT_VELOCITY_DAMPING * dt)
    }
    this.y += this.velocityY * dt
    const onGround = this.y >= this.groundY - BOT_SIZE
    const landed = wasAirborne && onGround
    if (onGround) {
      this.y = this.groundY - BOT_SIZE
      this.velocityY = 0
      this.holding = false
      this.hasDoubleJumpUsed = false
      if (landed && bufferedJump) {
        this.startGroundJump()
        this.jumpTriggeredThisFrame = true
      }
    }
    this.rotation = Math.max(-0.2, Math.min(0.14, this.velocityY / 2400))
    return landed
  }

  draw(ctx, x, time, powers = this.powers) {
    const grounded = this.y >= this.groundY - BOT_SIZE - 1
    const bob = grounded ? Math.sin(time * 13) * 2 : 0
    const y = this.y + bob
    const s = BOT_SIZE

    if (powers.shield > 0) {
      const pulse = 1 + Math.sin(time * 8) * 0.035
      ctx.save()
      ctx.strokeStyle = 'rgba(116, 240, 218, 0.58)'
      ctx.fillStyle = 'rgba(90, 225, 203, 0.1)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.ellipse(x + s / 2, y + s / 2, 45 * pulse, 48 * pulse, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    }

    if (powers.float > 0) {
      ctx.save()
      ctx.strokeStyle = 'rgba(126, 212, 240, 0.56)'
      ctx.lineWidth = 1.5
      ctx.setLineDash([3, 5])
      ctx.beginPath()
      ctx.ellipse(x + BOT_SIZE / 2, y + BOT_SIZE / 2, 49, 53, Math.sin(time * 1.4) * 0.08, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }

    ctx.save()
    ctx.translate(x + s / 2, y + s / 2)
    ctx.rotate(this.rotation * (grounded ? 0.35 : 1))
    ctx.translate(-s / 2, -s / 2)

    if (powers.doubleJump > 0) {
      ctx.fillStyle = this.hasDoubleJumpUsed ? 'rgba(246, 162, 87, 0.35)' : DOUBLE_JUMP_COLOR
      ctx.beginPath()
      ctx.arc(8, 41, 3, 0, Math.PI * 2)
      ctx.arc(56, 41, 3, 0, Math.PI * 2)
      ctx.fill()
    }

    if (powers.highJump > 0) {
      ctx.strokeStyle = 'rgba(255, 207, 99, 0.92)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(6, 14)
      ctx.lineTo(13, 7)
      ctx.lineTo(20, 14)
      ctx.moveTo(44, 14)
      ctx.lineTo(51, 7)
      ctx.lineTo(58, 14)
      ctx.stroke()
    }

    if (powers.float > 0) {
      ctx.fillStyle = 'rgba(126, 212, 240, 0.8)'
      ctx.beginPath()
      ctx.arc(5, 28 + Math.sin(time * 3) * 2, 2, 0, Math.PI * 2)
      ctx.arc(59, 34 + Math.sin(time * 3 + 1) * 2, 2.5, 0, Math.PI * 2)
      ctx.fill()
    }

    if (this.thrustBurst > 0) {
      const flame = 5 + Math.sin(time * 48) * 2
      ctx.fillStyle = 'rgba(255, 190, 101, 0.88)'
      ctx.beginPath()
      ctx.moveTo(18, 53)
      ctx.lineTo(24, 53)
      ctx.lineTo(21, 53 + flame)
      ctx.closePath()
      ctx.moveTo(39, 53)
      ctx.lineTo(45, 53)
      ctx.lineTo(42, 53 + flame)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = 'rgba(255, 239, 177, 0.9)'
      ctx.fillRect(20, 54, 2, flame * 0.48)
      ctx.fillRect(41, 54, 2, flame * 0.48)
    }

    ctx.fillStyle = 'rgba(79, 40, 35, 0.17)'
    ctx.beginPath()
    ctx.ellipse(s / 2, s + 5, 28, 5, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = '#473b37'
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(20, 49)
    ctx.lineTo(17, 58)
    ctx.lineTo(27, 58)
    ctx.moveTo(43, 49)
    ctx.lineTo(47, 57)
    ctx.lineTo(39, 57)
    ctx.stroke()
    ctx.fillStyle = COLORS.gold
    ctx.fillRect(15, 56, 13, 3)
    ctx.fillRect(37, 55, 13, 3)

    roundedRect(ctx, 10, 21, 45, 33, 12, '#7b8b83')
    roundedRect(ctx, 15, 25, 36, 24, 9, '#b8c5b2')
    roundedRect(ctx, 20, 11, 33, 25, 10, '#e8d4b0')
    roundedRect(ctx, 23, 14, 27, 19, 8, '#f7e9ca')

    ctx.fillStyle = '#76665b'
    ctx.fillRect(10, 34, 8, 5)
    ctx.fillRect(48, 36, 7, 5)
    ctx.fillStyle = '#c95f45'
    ctx.fillRect(12, 27, 4, 5)
    ctx.fillStyle = '#e68559'
    ctx.fillRect(43, 29, 7, 5)

    ctx.fillStyle = '#514b49'
    ctx.beginPath()
    ctx.ellipse(37, 23, 9, 8, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#72d9d2'
    ctx.beginPath()
    ctx.ellipse(38, 22, 5.5, 5.5, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#e8fff1'
    ctx.beginPath()
    ctx.arc(40, 20, 1.8, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#7e6553'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(24, 39)
    ctx.lineTo(39, 39)
    ctx.stroke()

    ctx.strokeStyle = '#6e5d50'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(25, 12)
    ctx.lineTo(23, 7)
    ctx.stroke()
    ctx.fillStyle = COLORS.rust
    ctx.beginPath()
    ctx.arc(22, 6, 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#f5ce75'
    ctx.beginPath()
    ctx.arc(50, 39, 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

function createPowerState() {
  return Object.fromEntries(POWER_TYPES.map((type) => [type, 0]))
}

function roundedRect(ctx, x, y, width, height, radius, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.fill()
}
