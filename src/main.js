import { Game } from './Game.js';
import { StoryManager } from './StoryManager.js';

let game = null;

// Bootstrap
window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  game = new Game(canvas);
  
  const storyManager = new StoryManager();

  // Elements
  const worldMap = document.getElementById('world-map');
  const topHud = document.getElementById('top-hud');
  const sidebar = document.getElementById('sidebar');
  const mapNodes = document.querySelectorAll('.map-node.unlocked');

  // Handle map node clicks
  mapNodes.forEach(node => {
    node.addEventListener('click', () => {
      const level = parseInt(node.dataset.level);
      
      // Hide World Map
      worldMap.classList.add('hidden');
      
      // Play Story
      storyManager.playIntro(level, () => {
        // When story finishes, start game UI
        topHud.classList.remove('hidden');
        sidebar.classList.remove('hidden');
        game.startLevel(level);
      });
    });
  });

  // Overlay buttons
  document.getElementById('back-map-btn').addEventListener('click', () => {
    document.getElementById('game-overlay').classList.add('hidden');
    topHud.classList.add('hidden');
    sidebar.classList.add('hidden');
    worldMap.classList.remove('hidden');
    game.stop();
  });

  document.getElementById('overlay-btn').addEventListener('click', () => {
    document.getElementById('game-overlay').classList.add('hidden');
    // For now just restart current level or we could detect victory to go next
    game.startLevel(game.currentLevelId);
  });

});
