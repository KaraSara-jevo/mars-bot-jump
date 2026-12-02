export class GameSound {
  constructor() {
    this.context = null
    this.enabled = true
  }

  start() {
    if (!this.enabled) return
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return
    this.context ||= new AudioContext()
    if (this.context.state === 'suspended') this.context.resume()
    this.play(420, 0.08, 'sine')
  }

  jump() {
    this.play(300, 0.1, 'triangle')
  }

  doubleJump() {
    this.play(640, 0.14, 'sawtooth')
  }

  collect() {
    this.play(760, 0.16, 'sine')
  }

  collectDoubleJump() {
    this.play(520, 0.2, 'square')
  }

  crash() {
    this.play(140, 0.22, 'sawtooth')
  }

  toggle() {
    this.enabled = !this.enabled
    return this.enabled
  }

  play(frequency, duration, type) {
    if (!this.enabled || !this.context) return
    const oscillator = this.context.createOscillator()
    const gain = this.context.createGain()
    oscillator.type = type
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, this.context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.08, this.context.currentTime + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + duration)
    oscillator.connect(gain)
    gain.connect(this.context.destination)
    oscillator.start()
    oscillator.stop(this.context.currentTime + duration)
  }
}
