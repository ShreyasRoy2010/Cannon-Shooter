import { formatScore } from './storage.js';

const SON_JOKES = [
  'IntegraSON 😭🥀',
  'DiviSON 😭🥀',
  'GravitaSON 😭🥀',
  'DerivaSON 😭🥀',
  'DifferentiaSON 😭🥀',
  'CalculaSON 😭🥀',
  'AcceleraSON 😭🥀',
  'FricSON 😭🥀',
  'GravitaSON 😭🥀',
  'NeutraSON 😭🥀',
  'EquaSON 😭🥀',
  'ProjecSON 😭🥀',
  'ApplicaSON 😭🥀',
  'ColliSON 😭🥀',
  'VeloSONity 😭🥀',
  'CalculaSON 😭🥀',
  'DifferenSON 😭🥀',
  'InertiaSON 😭🥀',
  'OscillaSON 😭🥀',
  'ResonaSON 😭🥀',
  'AccuraSON 😭🥀',
  'FricSON 😭🥀',
  'GravitaSON Pro Max 😭🥀',
  'MassSON 😭🥀',
  'FricSON 😭🥀',
  'EnergiSON 😭🥀',
  'CalculuSON Max 😭🥀',
  'NewtonianSON 😭🥀',
  'OrbitSON 😭🥀',
  'Projectile MotioSON 😭🥀',
  'Apple GravitatiSON 😭🥀',
  'AcceleraSON 😭🥀',
  'EquilibriSON 😭🥀',
  'MathematiSONion 😭🥀'
];

export class GameOverScreen {
  constructor() {
    this.playerEnding = document.getElementById('player-ending');
    this.newtonEnding = document.getElementById('newton-ending');
    this.drawEnding = document.getElementById('draw-ending');
    this.lastJoke = '';
  }

  hideAll() {
    this.playerEnding.classList.remove('visible');
    this.newtonEnding.classList.remove('visible');
    this.drawEnding.classList.remove('visible');
  }

  chooseJoke() {
    const choices = SON_JOKES.filter((joke) => joke !== this.lastJoke);
    const joke = choices[Math.floor(Math.random() * choices.length)] || SON_JOKES[0];
    this.lastJoke = joke;
    return joke;
  }

  show(result) {
    this.hideAll();
    const playerScore = formatScore(result.playerScore);
    const newtonScore = formatScore(result.newtonScore);
    const highScore = formatScore(result.highScore);

    if (result.winner === 'player') {
      document.getElementById('win-player-score').textContent = playerScore;
      document.getElementById('win-newton-score').textContent = newtonScore;
      document.getElementById('win-high-score').textContent = highScore;
      document.getElementById('player-ending-heading').innerHTML = 'You took revenge on Newton to expand<br>your syllabus 🔥';
      this.playerEnding.classList.add('visible');
      return;
    }

    if (result.winner === 'draw') {
      document.getElementById('draw-player-score').textContent = playerScore;
      document.getElementById('draw-newton-score').textContent = newtonScore;
      document.getElementById('draw-high-score').textContent = highScore;
      this.drawEnding.classList.add('visible');
      return;
    }

    document.getElementById('lose-player-score').textContent = playerScore;
    document.getElementById('lose-newton-score').textContent = newtonScore;
    document.getElementById('lose-high-score').textContent = highScore;
    document.getElementById('lose-joke').textContent = this.chooseJoke();
    this.newtonEnding.classList.add('visible');
  }
}
