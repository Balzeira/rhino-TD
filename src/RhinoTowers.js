export class RhinoTower {
  constructor(x, y, config) {
    this.x = x;
    this.y = y;
    this.id = config.id;
    this.name = config.name;
    this.range = config.range;
    this.damage = config.damage;
    this.fireRate = config.fireRate; // shots per sec
    this.cost = config.cost;
    this.type = config.type; // 'blocker' or 'ranged'
    
    // For blocker specifically
    this.maxHp = config.hp || 1;
    this.hp = this.maxHp;
    this.blockCount = config.blockCount || 1; // how many it can block at once
    this.blockedEnemies = [];

    this.fireTimer = 0;
    this.target = null;
    this.isAttacking = false;
    this.attackVisualTimer = 0;
    this.level = 1;
  }

  isDead() {
    return this.type === 'blocker' && this.hp <= 0;
  }

  update(dt, enemies) {
    if (this.isDead()) return;
    
    this.fireTimer -= dt;
    
    if (this.type === 'blocker') {
       // Melee attack blocked enemies
       if (this.blockedEnemies.length > 0 && this.fireTimer <= 0) {
         const tgt = this.blockedEnemies[0];
         if (tgt && !tgt.isDead()) {
           tgt.takeDamage(this.damage);
           this.isAttacking = true;
           this.attackVisualTimer = 0.1;
         }
         this.fireTimer = 1 / this.fireRate;
       }
       this.blockedEnemies = this.blockedEnemies.filter(e => !e.isDead());
    } else {
       // Ranged attack
       if (!this.target || this.target.isDead() || this.getDist(this.target) > this.range) {
         this.target = this.findTarget(enemies);
       }
       
       if (this.target && this.fireTimer <= 0) {
         this.target.takeDamage(this.damage);
         this.isAttacking = true;
         this.attackVisualTimer = 0.1;
         this.fireTimer = 1 / this.fireRate;
       }
    }

    if (this.attackVisualTimer > 0) {
      this.attackVisualTimer -= dt;
      if (this.attackVisualTimer <= 0) this.isAttacking = false;
    }
  }

  getDist(obj) {
    return Math.hypot(this.x - obj.x, this.y - obj.y);
  }

  findTarget(enemies) {
    // Find closest to end of path (simplification: just find first in range)
    for (const e of enemies) {
      if (this.getDist(e) <= this.range && !e.isDead()) return e;
    }
    return null;
  }

  draw(ctx) {
    if (this.isDead()) return;

    // Range circle (if selected, or debug)
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.range, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fill();

    // Draw Rhino cartoon shape
    ctx.fillStyle = '#6b705c'; // Rhino skin color
    
    if (this.id === 'barrage') {
      ctx.fillStyle = '#4a4e69'; // darker tank
    } else if (this.id === 'tank') {
      ctx.fillStyle = '#9c6644'; // brown heavy attacker
    }
    
    ctx.beginPath();
    ctx.ellipse(this.x, this.y, 25, 25, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw Horn
    ctx.fillStyle = '#ddbea9';
    ctx.beginPath();
    ctx.moveTo(this.x + 10, this.y - 15);
    ctx.lineTo(this.x + 35, this.y);
    ctx.lineTo(this.x + 10, this.y + 15);
    ctx.fill();
    ctx.stroke();

    // Attack visualization
    if (this.isAttacking && this.target) {
      ctx.strokeStyle = '#fff';
      if (this.id === 'tank') ctx.strokeStyle = '#fdda0d';
      ctx.lineWidth = this.id === 'tank' ? 5 : 2;
      ctx.beginPath();
      ctx.moveTo(this.x + 25, this.y);
      ctx.lineTo(this.target.x, this.target.y);
      ctx.stroke();
    } else if (this.isAttacking && this.type === 'blocker' && this.blockedEnemies.length > 0) {
      ctx.strokeStyle = '#ff4d4d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(this.x + 25, this.y);
      ctx.lineTo(this.blockedEnemies[0].x, this.blockedEnemies[0].y);
      ctx.stroke();
    }

    // HP Bar for blocker
    if (this.type === 'blocker') {
      ctx.fillStyle = '#333';
      ctx.fillRect(this.x - 20, this.y - 35, 40, 6);
      ctx.fillStyle = '#4caf50';
      ctx.fillRect(this.x - 20, this.y - 35, 40 * (this.hp / this.maxHp), 6);
    }
  }
}

export const RHINO_CLASSES = [
  { id: 'barrage', name: 'Barragem', type: 'blocker', range: 40, damage: 2, fireRate: 1, cost: 100, hp: 50, blockCount: 3, icon: '🛡️' },
  { id: 'tank', name: 'Tanque', type: 'ranged', range: 120, damage: 15, fireRate: 0.5, cost: 200, icon: '🪨' },
  { id: 'sniper', name: 'Atirador', type: 'ranged', range: 300, damage: 5, fireRate: 2, cost: 150, icon: '🏹' },
  { id: 'mage', name: 'Mago Rino', type: 'ranged', range: 150, damage: 8, fireRate: 1, cost: 250, icon: '✨' }
];

export function setupTowerUI() {
  const grid = document.getElementById('tower-grid');
  if(!grid) return;
  grid.innerHTML = '';
  
  RHINO_CLASSES.forEach(c => {
    const el = document.createElement('div');
    el.className = 'tower-card';
    el.dataset.id = c.id;
    el.innerHTML = `
      <div class="t-icon">${c.icon}</div>
      <div class="t-name">${c.name}</div>
      <div class="t-cost">🍌 ${c.cost}</div>
    `;
    
    el.onclick = () => {
      document.querySelectorAll('.tower-card').forEach(card => card.classList.remove('selected'));
      el.classList.add('selected');
      // Dispatch custom event to select
      window.dispatchEvent(new CustomEvent('tower-selected', {detail: {id: c.id}}));
    };
    grid.appendChild(el);
  });
}
