export class Settings {
  constructor() {
    this.difficulty = null;
    this.frequency = null;
    this.error = document.getElementById('settings-error');
    this.playButton = document.getElementById('settings-play');

    this.difficultyButtons = [...document.querySelectorAll('[data-difficulty]')];
    this.frequencyButtons = [...document.querySelectorAll('[data-frequency]')];

    this.difficultyButtons.forEach((button) => {
      button.addEventListener('click', () => {
        this.difficulty = button.dataset.difficulty;
        this.updateSelection(this.difficultyButtons, button);
        this.clearError();
      });
    });

    this.frequencyButtons.forEach((button) => {
      button.addEventListener('click', () => {
        this.frequency = Number(button.dataset.frequency);
        this.updateSelection(this.frequencyButtons, button);
        this.clearError();
      });
    });
  }

  updateSelection(buttons, selectedButton) {
    buttons.forEach((button) => {
      button.classList.toggle('selected', button === selectedButton);
      button.setAttribute('aria-pressed', String(button === selectedButton));
    });
  }

  clearError() {
    this.error.textContent = '';
  }

  getSettings() {
    if (!this.difficulty || !this.frequency) {
      this.error.textContent = 'Oi! Select both Hardness and Frequency first!';
      return null;
    }

    this.clearError();
    return {
      difficulty: this.difficulty,
      frequency: this.frequency
    };
  }
}
