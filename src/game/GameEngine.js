import { MarsBackground } from './background.js'
import { MarsBot } from './bot.js'
import {
  BOT_SIZE,
  DIFFICULTY,
  GAME_STATES,
  PLAYER_X,
  POWER_TYPES,
} from './constants.js'
import { ObstacleField } from './obstacles.js'
import { GameSound } from './sound.js'
import { getBestScore, saveBestScore } from './storage.js'

export class GameEngine {
  constructor(canvas, onUiChange) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.onUiChange = onUiChange
    this.width = 0
    this.height = 0
    this.dpr = 1
    this.state = GAME_STATES.MENU
    this.score = 0
    this.best = getBestScore()
    this.elapsed = 0
    this.lastUiTime = 0
    this.lastUiScore = -1
    this.lastPowerKey = ''
    this.lastDoubleJumpReady = false
    this.background = new MarsBackground()
    this.bot = new MarsBot()
    this.obstacles = new ObstacleField()
    this.sound = new GameSound()
    this.onFrame = this.onFrame.bind(this)
    this.onKeyDown = this.onKeyDown.bind(this)
    this.onKeyUp = this.onKeyUp.bind(this)
    this.onViewportChange = this.onViewportChange.bind(this)
    this.onDprChange = this.onDprChange.bind(this)
    this.resizeObserver = new ResizeObserver(() => this.resize())
  }

  mount() {
    this.resizeObserver.observe(this.canvas)
    window.addEventListener('keydown', this.onKeyDown)
    window.addEventListener('keyup', this.onKeyUp)
    window.addEventListener('resize', this.onViewportChange)
    window.addEventListener('orientationchange', this.onViewportChange)
    this.watchDevicePixelRatio()
    this.resize()
    this.publishUi(true)
    this.animationId = requestAnimationFrame(this.onFrame)
  }

  destroy() {
    cancelAnimationFrame(this.animationId)
    this.resizeObserver.disconnect()
    window.removeEventListener('keydown', this.onKeyDown)
    window.removeEventListener('keyup', this.onKeyUp)
    window.removeEventListener('resize', this.onViewportChange)
    window.removeEventListener('orientationchange', this.onViewportChange)
    this.dprQuery?.removeEventListener('change', this.onDprChange)
  }

  onViewportChange() {
    this.resize()
    this.watchDevicePixelRatio()
  }

  onDprChange() {
    this.resize()
    this.watchDevicePixelRatio()
  }

  watchDevicePixelRatio() {
    this.dprQuery?.removeEventListener('change', this.onDprChange)
    this.dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
    this.dprQuery.addEventListener('change', this.onDprChange, { once: true })
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const previousGroundY = this.groundY
    const hadDimensions = this.height > 0
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.width = rect.width
    this.height = rect.height
    const pixelWidth = Math.round(rect.width * this.dpr)
    const pixelHeight = Math.round(rect.height * this.dpr)
    if (this.canvas.width !== pixelWidth) this.canvas.width = pixelWidth
    if (this.canvas.height !== pixelHeight) this.canvas.height = pixelHeight
    this.groundY = this.height * 0.79 + 20
    if (this.state === GAME_STATES.PLAYING && hadDimensions) {
      const groundDelta = this.groundY - previousGroundY
      this.bot.y += groundDelta
      this.bot.groundY = this.groundY
      this.obstacles.rebaseGround(groundDelta, this.groundY)
    } else {
      this.bot.reset(this.groundY)
    }
  }

  start() {
    this.score = 0
    this.elapsed = 0
    this.obstacles.reset()
    this.bot.reset(this.groundY || this.height * 0.81)
    this.state = GAME_STATES.PLAYING
    this.lastUiScore = -1
    this.lastUiTime = 0
    this.lastPowerKey = ''
    this.lastDoubleJumpReady = false
    this.previousFrame = 0
    this.sound.start()
    this.publishUi(true)
  }

  jumpStart() {
    if (this.state !== GAME_STATES.PLAYING) return
    const jump = this.bot.jump()
    if (jump === 'ground') this.sound.jump()
    if (jump === 'double') {
      this.sound.doubleJump()
      this.publishUi(true)
    }
  }

  jumpEnd() {
    this.bot.release()
  }

  toggleSound() {
    this.sound.toggle()
    this.publishUi(true)
  }

  onKeyDown(event) {
    if (!['Space', 'ArrowUp'].includes(event.code)) return
    event.preventDefault()
    if (event.repeat) return
    if (this.state === GAME_STATES.MENU || this.state === GAME_STATES.GAME_OVER) {
      this.start()
      return
    }
    this.jumpStart()
  }

  onKeyUp(event) {
    if (event.code === 'Space' || event.code === 'ArrowUp') this.jumpEnd()
  }

  onFrame(timestamp) {
    const dt = Math.min((timestamp - (this.previousFrame || timestamp)) / 1000, 0.04)
    this.previousFrame = timestamp
    this.update(dt, timestamp)
    this.render()
    this.animationId = requestAnimationFrame(this.onFrame)
  }

  update(dt, timestamp) {
    const speed = this.state === GAME_STATES.PLAYING ? this.runSpeed() : 95
    this.background.update(dt, speed)
    if (this.state !== GAME_STATES.PLAYING) return

    this.elapsed += dt
    this.score = Math.floor(this.elapsed * (10 + Math.min(this.elapsed * 0.16, 8)))
    const landed = this.bot.update(dt)
    if (this.bot.jumpTriggeredThisFrame) this.sound.jump()
    this.obstacles.update(dt, this.width, this.groundY, speed, this.score)
    const crashed = this.obstacles.collide(
      this.playerX,
      this.bot.y,
      BOT_SIZE,
      (kind) => {
        this.bot.activatePower(kind)
        if (kind === 'doubleJump') this.sound.collectDoubleJump()
        else this.sound.collect()
        this.publishUi(true)
      },
      this.bot.isPowerActive('shield'),
    )
    if (crashed) {
      this.state = GAME_STATES.GAME_OVER
      this.bot.release()
      this.sound.crash()
      if (this.score > this.best) {
        this.best = this.score
        saveBestScore(this.best)
      }
      this.publishUi(true)
      return
    }

    if (landed || timestamp - this.lastUiTime >= 100 || this.score !== this.lastUiScore) {
      this.publishUi(false)
      this.lastUiTime = timestamp
      this.lastUiScore = this.score
    }
  }

  render() {
    if (!this.ctx || !this.width || !this.height) return
    const ctx = this.ctx
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    const groundY = this.background.draw(ctx, this.width, this.height)
    if (this.state === GAME_STATES.PLAYING) {
      this.obstacles.draw(ctx, this.background.time)
    } else {
      this.drawMenuDecor(ctx, groundY)
    }
    this.bot.groundY = groundY
    if (this.state !== GAME_STATES.PLAYING) this.bot.y = groundY - BOT_SIZE
    this.bot.draw(ctx, this.playerX, this.background.time)
  }

  get playerX() {
    return Math.min(PLAYER_X, this.width * 0.22)
  }

  runSpeed() {
    const progress = 1 - Math.exp(-this.score * DIFFICULTY.accelerationRate)
    return Math.min(
      DIFFICULTY.maxSpeed,
      DIFFICULTY.baseSpeed + (DIFFICULTY.maxSpeed - DIFFICULTY.baseSpeed) * progress,
    )
  }

  drawMenuDecor(ctx, groundY) {
    const x = this.width * 0.68
    const y = groundY - 117
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(Math.sin(this.background.time * 0.7) * 0.15)
    ctx.fillStyle = '#76584f'
    ctx.beginPath()
    ctx.moveTo(-26, -13)
    ctx.lineTo(19, -20)
    ctx.lineTo(30, 7)
    ctx.lineTo(3, 20)
    ctx.lineTo(-28, 13)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  publishUi(force) {
    const powerKey = POWER_TYPES.map((type) => Math.ceil(this.bot.powers[type])).join(':')
    const doubleJumpReady = this.bot.powers.doubleJump > 0 && !this.bot.hasDoubleJumpUsed
    if (
      !force
      && powerKey === this.lastPowerKey
      && doubleJumpReady === this.lastDoubleJumpReady
      && this.score === this.lastUiScore
    ) return
    this.onUiChange({
      state: this.state,
      score: this.score,
      best: this.best,
      powers: { ...this.bot.powers },
      doubleJumpReady,
      soundEnabled: this.sound.enabled,
    })
    this.lastUiScore = this.score
    this.lastPowerKey = powerKey
    this.lastDoubleJumpReady = doubleJumpReady
  }
}
