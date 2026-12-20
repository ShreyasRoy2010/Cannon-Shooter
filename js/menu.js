import { getHighScore, getLastScore, formatScore } from './storage.js';

export class Menu {
  constructor() {
    this.lastScore = document.getElementById('menu-last-score');
    this.highScore = document.getElementById('menu-high-score');
    this.update();
  }

  update() {
    this.lastScore.textContent = formatScore(getLastScore());
    this.highScore.textContent = formatScore(getHighScore());
  }
}
