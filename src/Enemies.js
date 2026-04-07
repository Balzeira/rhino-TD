export class Enemy {
  constructor(path, config) {
    this.path = path;
    this.x = path[0].x;
    this.y = path[0].y;
    
    this.hp = config.hp;
    this.maxHp = config.hp;
    this.speed = config.speed;
    this.damage = config.damage || 1;
    this.reward = config.reward || 10;
    this.color = config.color || '#ff4d4d';

    this.currentWaypoint = 1;
    this.reachedEnd = false;

    this.blockedBy = null; // Reference to 'barrage' tower
  }

  isDead() {
    return this.hp <= 0;
  }

  takeDamage(amt) {
    this.hp -= amt;
  }

  update(dt, towers) {
    if (this.isDead() || this.reachedEnd) return;

    // Check if currently blocked
    if (this.blockedBy) {
      if (this.blockedBy.isDead()) {
        this.blockedBy = null; // Freed
      } else {
        // Attack blocker
        this.blockedBy.hp -= this.damage * dt * 0.5; // dps
        return; // Stop moving
      }
    }

    // Collision check with blockers
    for (const t of towers) {
      if (t.type === 'blocker' && !t.isDead()) {
        if (t.blockedEnemies.length < t.blockCount) {
          const dist = Math.hypot(this.x - t.x, this.y - t.y);
          if (dist < 40) { // Collision radius
            this.blockedBy = t;
            t.blockedEnemies.push(this);
            return;
          }
        }
      }
    }

    // Movement
    if (this.currentWaypoint >= this.path.length) {
      this.reachedEnd = true;
      return;
    }

    const target = this.path[this.currentWaypoint];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= this.speed * dt) {
      this.x = target.x;
      this.y = target.y;
      this.currentWaypoint++;
    } else {
      this.x += (dx / dist) * this.speed * dt;
      this.y += (dy / dist) * this.speed * dt;
    }
  }

  draw(ctx) {
    if (this.isDead()) return;

    // Hunter Henchman simple cartoon shape
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Eye mask (bandit style)
    ctx.fillStyle = '#222';
    ctx.fillRect(this.x - 10, this.y - 5, 20, 8);

    // HP Bar
    ctx.fillStyle = '#333';
    ctx.fillRect(this.x - 15, this.y - 22, 30, 4);
    ctx.fillStyle = '#ff4d4d';
    ctx.fillRect(this.x - 15, this.y - 22, 30 * (this.hp / this.maxHp), 4);
  }
}
