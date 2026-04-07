export class StoryManager {
  constructor() {
    this.screen = document.getElementById('story-screen');
    this.speakerName = document.getElementById('speaker-name');
    this.dialogueText = document.getElementById('dialogue-text');
    this.nextBtn = document.getElementById('next-dialogue-btn');
    this.speakerImg = document.getElementById('speaker-img');

    this.currentDialogues = [];
    this.currentIndex = 0;
    this.onComplete = null;

    this.nextBtn.addEventListener('click', () => {
      this.currentIndex++;
      this.showCurrentDialogue();
    });

    this.dialogues = {
      1: [
        { speaker: 'Rei Rinoceronte', text: 'Nossos batedores avistaram pegadas estranhas na Savana Pacífica.', emoji: '🦏' },
        { speaker: 'Batedor', text: 'São os capangas do maldito Caçador Turco! Estão cortando as acácias!', emoji: '🏃' },
        { speaker: 'Rei Rinoceronte', text: 'Preparem a primeira linha de defesa! Não deixarão passar!', emoji: '🦏' }
      ]
    };
  }

  playIntro(level, onComplete) {
    if (!this.dialogues[level]) {
      // If no dialogue, skip
      if (onComplete) onComplete();
      return;
    }

    this.currentDialogues = this.dialogues[level];
    this.currentIndex = 0;
    this.onComplete = onComplete;
    this.screen.classList.remove('hidden');
    
    this.showCurrentDialogue();
  }

  showCurrentDialogue() {
    if (this.currentIndex >= this.currentDialogues.length) {
      this.screen.classList.add('hidden');
      if (this.onComplete) this.onComplete();
      return;
    }

    const d = this.currentDialogues[this.currentIndex];
    this.speakerName.innerText = d.speaker;
    this.dialogueText.innerText = d.text;
    this.speakerImg.innerText = d.emoji || '🦏';
    
    // Change style based on speaker
    if (d.speaker === 'Caçador Turco') {
      this.speakerImg.style.background = '#8e1c1c';
    } else {
      this.speakerImg.style.background = '#7a4f28';
    }
  }
}
