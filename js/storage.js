const LAST_SCORE_KEY = 'cannonShooterLastScore';
const HIGH_SCORE_KEY = 'cannonShooterHighScore';

function readNumber(key) {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) && value >= 0 ? value : 0;
  } catch (error) {
    console.warn('Local storage is unavailable in this browser.', error);
    return 0;
  }
}

function writeNumber(key, value) {
  try {
    localStorage.setItem(key, String(Math.max(0, Math.floor(value))));
  } catch (error) {
    console.warn('Could not save the score in local storage.', error);
  }
}

export function getLastScore() {
  return readNumber(LAST_SCORE_KEY);
}

export function getHighScore() {
  return readNumber(HIGH_SCORE_KEY);
}

export function saveLastScore(score) {
  writeNumber(LAST_SCORE_KEY, score);
}

export function saveHighScore(score) {
  const nextScore = Math.max(getHighScore(), Math.floor(score));
  writeNumber(HIGH_SCORE_KEY, nextScore);
  return nextScore;
}

export function formatScore(score) {
  return String(Math.max(0, Math.floor(score))).padStart(2, '0');
}
