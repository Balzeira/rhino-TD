import { MapGenerator } from './MapGenerator.js';
import { RhinoTower, RHINO_CLASSES, setupTowerUI } from './RhinoTowers.js';
import { Enemy } from './Enemies.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    
    this.mapGen = new MapGenerator(this.width, this.height);
    this.isRunning = false;
    this.lastTime = 0;
    
    this.levelData = null;
    this.currentLevelId = 1;
    this.hp = 100;
    this.gold = 500;
    this.currentWave = 0;
    this.maxWaves = 10;
    this.waveTimer = 3; // Start first wave in 3 seconds
    this.enemiesToSpawn = 0;
    this.spawnTimer = 0;

    this.towers = [];
    this.enemies = [];
    this.selectedTowerId = null;
    
    this.bindEvents();
    setupTowerUI();
  }
  
  bindEvents() {
    this.canvas.addEventListener('click', (e) => {
      if (!this.isRunning || !this.selectedTowerId) return;
      
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      this.tryPlaceTower(x, y);
    });

    window.addEventListener('tower-selected', (e) => {
      this.selectedTowerId = e.detail.id;
    });
  }

  tryPlaceTower(x, y) {
    const config = RHINO_CLASSES.find(c => c.id === this.selectedTowerId);
    if (!config || this.gold < config.cost) return;

    // Grid snap
    const cs = this.mapGen.cellSize;
    const gx = Math.floor(x / cs) * cs + cs / 2;
    const gy = Math.floor(y / cs) * cs + cs / 2;

    // Check overlap with existing towers
    if (this.towers.some(t => t.x === gx && t.y === gy)) return;

    // Placement rules
    const onPath = this.mapGen.isOnPath(gx, gy, 45);
    
    if (config.id === 'barrage') {
      if (!onPath) return; // Barrage must be on path to block
    } else {
      if (onPath) return; // Other units must be outside the path
    }
    
    const newTower = new RhinoTower(gx, gy, config);
    this.towers.push(newTower);
    this.gold -= config.cost;
    this.updateHUD();
  }

  startLevel(levelId) {
    this.currentLevelId = levelId;
    this.levelData = this.mapGen.loadLevel(levelId);
    this.isRunning = true;
    this.lastTime = performance.now();
    this.hp = 100;
    this.gold = 500;
    this.currentWave = 0;
    this.enemies = [];
    this.towers = [];
    this.updateHUD();
    
    requestAnimationFrame((t) => this.loop(t));
  }

  stop() {
    this.isRunning = false;
  }

  
  updateHUD() {
    document.getElementById('hp-disp').innerText = Math.ceil(this.hp);
    document.getElementById('gold-disp').innerText = this.gold;
    document.getElementById('wave-disp').innerText = this.currentWave;
    document.getElementById('max-wave-disp').innerText = this.maxWaves;
  }

  loop(timestamp) {
    if (!this.isRunning) return;
    
    const dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;
    
    this.update(dt);
    this.draw();
    
    requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    // Wave management
    if (this.enemiesToSpawn > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnEnemy();
        this.enemiesToSpawn--;
        this.spawnTimer = 1.0; // 1 second between spawns
      }
    } else if (this.enemies.length === 0) {
      this.waveTimer -= dt;
      if (this.waveTimer <= 0) {
        this.startNextWave();
      }
    }

    // Update Towers
    this.towers.forEach(t => t.update(dt, this.enemies));
    this.towers = this.towers.filter(t => !t.isDead());

    // Update Enemies
    this.enemies.forEach(e => e.update(dt, this.towers));
    
    // Check end reaching
    this.enemies.forEach(e => {
       if (e.reachedEnd) {
         this.hp -= e.damage;
         e.hp = 0; // mark for removal
         this.updateHUD();
       }
    });

    // Cleanup dead enemies
    this.enemies = this.enemies.filter(e => {
      if (e.isDead()) {
        if (!e.reachedEnd) this.gold += e.reward;
        this.updateHUD();
        return false;
      }
      return true;
    });

    if (this.hp <= 0) {
      this.isRunning = false;
      this.showOverlay("Derrota!", "O Reino Rinoceronte caiu...");
    }
  }

  startNextWave() {
    this.currentWave++;
    if (this.currentWave > this.maxWaves) {
      this.isRunning = false;
      this.showOverlay("Vitória!", "O Caçador Turco recuou!");
      return;
    }
    this.enemiesToSpawn = 5 + this.currentWave * 2;
    this.spawnTimer = 0;
    this.updateHUD();
  }

  spawnEnemy() {
    const config = {
      hp: 20 + this.currentWave * 10,
      speed: 60 + this.currentWave * 5,
      reward: 15,
      damage: 1,
      color: '#ff4d4d'
    };
    // Higher probability of tougher enemies in later waves
    if (this.currentWave > 3 && Math.random() > 0.7) {
      config.hp *= 2;
      config.color = '#8e1c1c';
      config.speed *= 0.7;
      config.reward = 30;
    }
    
    this.enemies.push(new Enemy(this.levelData.path, config));
  }

  showOverlay(title, desc) {
    const overlay = document.getElementById('game-overlay');
    document.getElementById('overlay-title').innerText = title;
    overlay.classList.remove('hidden');
  }

  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.mapGen.draw(this.ctx, this.levelData);
    
    this.towers.forEach(t => t.draw(this.ctx));
    this.enemies.forEach(e => e.draw(this.ctx));
  }
}
