export class MapGenerator {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    
    // Grid size for placing towers safely around path
    this.cellSize = 64; 
    this.path = [];
  }

  loadLevel(level) {
    // Retorna { bg: color, path: [{x,y}, ...] }
    if (level === 1) { // Savana
      this.path = [
        { x: -50, y: 200 },
        { x: 300, y: 200 },
        { x: 300, y: 500 },
        { x: 700, y: 500 },
        { x: 700, y: 150 },
        { x: 1100, y: 150 }
      ];
      return { bg: '#e5b25d', pathColor: '#c48f43' }; // Dirt path
    }
    return null;
  }

  isOnPath(x, y, threshold = 40) {
    // Check if (x,y) is within threshold distance of any path segment
    for (let i = 0; i < this.path.length - 1; i++) {
        const p1 = this.path[i];
        const p2 = this.path[i+1];
        
        // Distance from point to line segment
        const dist = this.distToSegment({x, y}, p1, p2);
        if (dist <= threshold) return true;
    }
    return false;
  }

  distToSegment(p, v, w) {
    const l2 = Math.pow(v.x - w.x, 2) + Math.pow(v.y - w.y, 2);
    if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
    let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
  }

  draw(ctx, mapData) {
    if (!mapData) return;
    
    // Draw background
    ctx.fillStyle = mapData.bg;
    ctx.fillRect(0, 0, this.width, this.height);

    // Draw grid lines faintly for visual placement aid
    ctx.strokeStyle = 'rgba(0,0,0,0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < this.width; x += this.cellSize) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.height); ctx.stroke();
    }
    for (let y = 0; y < this.height; y += this.cellSize) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.width, y); ctx.stroke();
    }

    // Draw Path
    if (this.path.length < 2) return;
    
    ctx.strokeStyle = mapData.pathColor || '#8B4513';
    ctx.lineWidth = 60; // Track width
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    
    ctx.beginPath();
    ctx.moveTo(this.path[0].x, this.path[0].y);
    for(let i = 1; i < this.path.length; i++) {
       ctx.lineTo(this.path[i].x, this.path[i].y);
    }
    ctx.stroke();

    // Draw inner details of path
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.path[0].x, this.path[0].y + 20);
    for(let i = 1; i < this.path.length; i++) {
       ctx.lineTo(this.path[i].x, this.path[i].y + (Math.random()*40 - 20));
    }
    ctx.stroke();
  }
}
