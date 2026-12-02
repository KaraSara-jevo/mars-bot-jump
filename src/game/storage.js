const BEST_KEY = 'mars-bot-jump-best'

export function getBestScore() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0
  } catch (error) {
    console.warn('Could not read the saved best score.', error)
    return 0
  }
}

export function saveBestScore(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score))
    return true
  } catch (error) {
    console.warn('Could not save the best score.', error)
    return false
  }
}
