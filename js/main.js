import { Menu } from './menu.js';
import { Settings } from './settings.js';
import { Game } from './game.js';
import { GameOverScreen } from './gameOver.js';
import { getHighScore, saveLastScore } from './storage.js';

const screens = {
  menu: document.getElementById('menu-screen'),
  settings: document.getElementById('settings-screen'),
  game: document.getElementById('game-screen'),
  gameover: document.getElementById('gameover-screen')
};

function showScreen(name) {
  Object.entries(screens).forEach(([key, screen]) => {
    screen.classList.toggle('active', key === name);
  });
}

const menu = new Menu();
const settings = new Settings();
const gameOverScreen = new GameOverScreen();

const game = new Game(document.getElementById('game-canvas'), {
  onHighScoreChange: () => menu.update(),
  onGameOver: (result) => {
    saveLastScore(result.playerScore);
    menu.update();
    gameOverScreen.show({
      ...result,
      highScore: getHighScore()
    });
    showScreen('gameover');
  }
});

document.getElementById('menu-start').addEventListener('click', () => {
  showScreen('settings');
});

document.getElementById('settings-play').addEventListener('click', () => {
  const selected = settings.getSettings();
  if (!selected) return;
  showScreen('game');
  game.start(selected);
});

function returnToSettings() {
  game.stop();
  showScreen('settings');
}

document.getElementById('play-again-win').addEventListener('click', returnToSettings);
document.getElementById('play-again-draw').addEventListener('click', returnToSettings);
document.getElementById('nose-restart').addEventListener('click', returnToSettings);

window.addEventListener('pageshow', () => menu.update());
