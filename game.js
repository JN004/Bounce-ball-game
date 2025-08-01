class BounceGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        // Game state
        this.level = 1;
        this.lives = 3;
        this.paused = false;
        this.gameOver = false;
        
        // Ball properties
        this.ball = {
            x: 50,
            y: 50,
            radius: 12,
            vx: 0,
            vy: 0,
            maxSpeed: 3,
            bounceForce: 0.7,
            gravity: 0.25,
            friction: 0.95,
            groundFriction: 0.85
        };
        
        // Input handling
        this.keys = {};
        this.setupControls();
        
        // Game objects
        this.platforms = [];
        this.spikes = [];
        this.rings = [];
        this.goal = null;
        
        this.loadLevel(this.level);
        this.gameLoop();
    }
    
    setupControls() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
    }
    
    loadLevel(levelNum) {
        this.platforms = [];
        this.spikes = [];
        this.rings = [];
        
        // Reset ball position
        this.ball.x = 50;
        this.ball.y = 50;
        this.ball.vx = 0;
        this.ball.vy = 0;
        
        // Level designs
        const levels = {
            1: {
                platforms: [
                    {x: 0, y: 580, width: 400, height: 20},
                    {x: 100, y: 500, width: 200, height: 20},
                    {x: 50, y: 400, width: 100, height: 20},
                    {x: 250, y: 350, width: 100, height: 20},
                    {x: 150, y: 250, width: 100, height: 20},
                    {x: 300, y: 150, width: 100, height: 20}
                ],
                spikes: [
                    {x: 120, y: 480, width: 20, height: 20},
                    {x: 200, y: 480, width: 20, height: 20},
                    {x: 270, y: 330, width: 20, height: 20}
                ],
                rings: [
                    {x: 75, y: 370, collected: false},
                    {x: 175, y: 220, collected: false},
                    {x: 325, y: 120, collected: false}
                ],
                goal: {x: 350, y: 100, width: 30, height: 30}
            },
            2: {
                platforms: [
                    {x: 0, y: 580, width: 400, height: 20},
                    {x: 300, y: 500, width: 100, height: 20},
                    {x: 100, y: 450, width: 80, height: 20},
                    {x: 250, y: 400, width: 60, height: 20},
                    {x: 50, y: 350, width: 80, height: 20},
                    {x: 200, y: 300, width: 60, height: 20},
                    {x: 320, y: 250, width: 80, height: 20},
                    {x: 100, y: 200, width: 100, height: 20},
                    {x: 250, y: 100, width: 150, height: 20}
                ],
                spikes: [
                    {x: 320, y: 480, width: 20, height: 20},
                    {x: 140, y: 430, width: 20, height: 20},
                    {x: 280, y: 380, width: 20, height: 20},
                    {x: 100, y: 330, width: 20, height: 20},
                    {x: 230, y: 280, width: 20, height: 20}
                ],
                rings: [
                    {x: 350, y: 470, collected: false},
                    {x: 125, y: 420, collected: false},
                    {x: 275, y: 370, collected: false},
                    {x: 225, y: 270, collected: false},
                    {x: 325, y: 70, collected: false}
                ],
                goal: {x: 280, y: 50, width: 30, height: 30}
            }
        };
        
        const currentLevel = levels[levelNum] || levels[1];
        this.platforms = currentLevel.platforms;
        this.spikes = currentLevel.spikes;
        this.rings = currentLevel.rings;
        this.goal = currentLevel.goal;
    }
    
    update() {
        if (this.paused || this.gameOver) return;
        
        // Enhanced input handling with full directional control
        const inputForce = 0.6;
        const jumpForce = 10;
        const airControl = 0.4; // Reduced air control for more realistic physics
        
        // Check if ball is on ground (for jump and ground movement)
        const isOnGround = this.isOnGround();
        
        // Horizontal movement (Arrow keys OR WASD)
        if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) {
            if (isOnGround) {
                this.ball.vx -= inputForce;
            } else {
                this.ball.vx -= inputForce * airControl;
            }
        }
        if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) {
            if (isOnGround) {
                this.ball.vx += inputForce;
            } else {
                this.ball.vx += inputForce * airControl;
            }
        }
        
        // Vertical movement (Arrow keys OR WASD)
        if (this.keys['ArrowUp'] || this.keys['w'] || this.keys['W']) {
            if (isOnGround) {
                this.ball.vy = -jumpForce;
            } else if (this.ball.vy > 0) {
                this.ball.vy -= 0.3;
            }
        }
        
        // Downward control (Arrow keys OR WASD)
        if (this.keys['ArrowDown'] || this.keys['s'] || this.keys['S']) {
            if (!isOnGround) {
                this.ball.vy += 0.5;
            }
        }
        
        // Apply physics
        this.ball.vy += this.ball.gravity;
        
        // Apply friction differently based on ground contact
        if (isOnGround) {
            this.ball.vx *= this.ball.groundFriction; // More friction on ground
        } else {
            this.ball.vx *= this.ball.friction; // Less air resistance
        }
        
        // Limit speed with different limits for different directions
        this.ball.vx = Math.max(-this.ball.maxSpeed * 1.2, Math.min(this.ball.maxSpeed * 1.2, this.ball.vx));
        this.ball.vy = Math.max(-15, Math.min(15, this.ball.vy));
        
        // Update position
        this.ball.x += this.ball.vx;
        this.ball.y += this.ball.vy;
        
        // Wall collisions with enhanced bouncing
        if (this.ball.x - this.ball.radius < 0) {
            this.ball.x = this.ball.radius;
            this.ball.vx = Math.abs(this.ball.vx) * this.ball.bounceForce; // Bounce right
        }
        if (this.ball.x + this.ball.radius > this.width) {
            this.ball.x = this.width - this.ball.radius;
            this.ball.vx = -Math.abs(this.ball.vx) * this.ball.bounceForce; // Bounce left
        }
        
        // Platform collisions with improved bounce direction
        this.platforms.forEach(platform => {
            if (this.checkCollision(this.ball, platform)) {
                const ballCenterX = this.ball.x;
                const ballCenterY = this.ball.y;
                const platformCenterX = platform.x + platform.width / 2;
                const platformCenterY = platform.y + platform.height / 2;
                
                // Determine collision side based on ball position and velocity
                const dx = ballCenterX - platformCenterX;
                const dy = ballCenterY - platformCenterY;
                
                // Top collision (ball hitting from above)
                if (this.ball.vy > 0 && dy < 0 && Math.abs(dx) < platform.width / 2) {
                    this.ball.y = platform.y - this.ball.radius;
                    this.ball.vy = -Math.abs(this.ball.vy) * this.ball.bounceForce;
                    
                    // Add slight horizontal influence based on where ball hits platform
                    const hitPosition = (ballCenterX - platform.x) / platform.width;
                    this.ball.vx += (hitPosition - 0.5) * 2;
                }
                // Bottom collision (ball hitting from below)
                else if (this.ball.vy < 0 && dy > 0 && Math.abs(dx) < platform.width / 2) {
                    this.ball.y = platform.y + platform.height + this.ball.radius;
                    this.ball.vy = Math.abs(this.ball.vy) * this.ball.bounceForce;
                }
                // Side collisions
                else {
                    if (dx < 0) {
                        this.ball.x = platform.x - this.ball.radius;
                        this.ball.vx = -Math.abs(this.ball.vx) * this.ball.bounceForce;
                    } else {
                        this.ball.x = platform.x + platform.width + this.ball.radius;
                        this.ball.vx = Math.abs(this.ball.vx) * this.ball.bounceForce;
                    }
                }
            }
        });
        
        // Spike collisions
        this.spikes.forEach(spike => {
            if (this.checkCollision(this.ball, spike)) {
                this.loseLife();
            }
        });
        
        // Ring collection
        this.rings.forEach(ring => {
            if (!ring.collected && this.distance(this.ball, ring) < this.ball.radius + 15) {
                ring.collected = true;
            }
        });
        
        // Goal check
        if (this.goal && this.checkCollision(this.ball, this.goal)) {
            if (this.rings.every(ring => ring.collected)) {
                this.nextLevel();
            }
        }
        
        // Fall off screen
        if (this.ball.y > this.height + 50) {
            this.loseLife();
        }
    }
    
    // Helper function to check if ball is on ground
    isOnGround() {
        const groundThreshold = 2;
        let isOnGround = false;
        
        // Check if ball is close to any platform top
        for (let platform of this.platforms) {
            if (this.ball.x + this.ball.radius > platform.x &&
                this.ball.x - this.ball.radius < platform.x + platform.width &&
                this.ball.y + this.ball.radius >= platform.y - groundThreshold &&
                this.ball.y + this.ball.radius <= platform.y + groundThreshold + 5) {
                isOnGround = true;
                break;
            }
        }
        
        // Check if ball is on bottom boundary
        if (this.ball.y + this.ball.radius >= this.height - groundThreshold) {
            isOnGround = true;
        }
        
        return isOnGround;
    }
    
    checkCollision(ball, rect) {
        return ball.x + ball.radius > rect.x &&
               ball.x - ball.radius < rect.x + rect.width &&
               ball.y + ball.radius > rect.y &&
               ball.y - ball.radius < rect.y + rect.height;
    }
    
    distance(obj1, obj2) {
        return Math.sqrt((obj1.x - obj2.x) ** 2 + (obj1.y - obj2.y) ** 2);
    }
    
    loseLife() {
        this.lives--;
        document.getElementById('lives').textContent = this.lives;
        
        if (this.lives <= 0) {
            this.gameOver = true;
            alert('Game Over! Click Restart to play again.');
        } else {
            // Reset ball position
            this.ball.x = 50;
            this.ball.y = 50;
            this.ball.vx = 0;
            this.ball.vy = 0;
        }
    }
    
    nextLevel() {
        this.level++;
        document.getElementById('level').textContent = this.level;
        
        if (this.level > 2) {
            alert('Congratulations! You completed all levels!');
            this.restart();
        } else {
            this.loadLevel(this.level);
        }
    }
    
    render() {
        // Clear canvas
        this.ctx.fillStyle = '#1a1a1a';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Draw platforms
        this.ctx.fillStyle = '#95a5a6';
        this.platforms.forEach(platform => {
            this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        });
        
        // Draw spikes
        this.ctx.fillStyle = '#e74c3c';
        this.spikes.forEach(spike => {
            this.ctx.fillRect(spike.x, spike.y, spike.width, spike.height);
            // Draw spike triangles
            this.ctx.beginPath();
            this.ctx.moveTo(spike.x + spike.width/2, spike.y - 10);
            this.ctx.lineTo(spike.x, spike.y);
            this.ctx.lineTo(spike.x + spike.width, spike.y);
            this.ctx.closePath();
            this.ctx.fill();
        });
        
        // Draw rings
        this.rings.forEach(ring => {
            if (!ring.collected) {
                this.ctx.strokeStyle = '#f39c12';
                this.ctx.lineWidth = 4;
                this.ctx.beginPath();
                this.ctx.arc(ring.x, ring.y, 15, 0, Math.PI * 2);
                this.ctx.stroke();
                
                this.ctx.strokeStyle = '#f1c40f';
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.arc(ring.x, ring.y, 10, 0, Math.PI * 2);
                this.ctx.stroke();
            }
        });
        
        // Draw goal
        if (this.goal) {
            const allRingsCollected = this.rings.every(ring => ring.collected);
            this.ctx.fillStyle = allRingsCollected ? '#2ecc71' : '#7f8c8d';
            this.ctx.fillRect(this.goal.x, this.goal.y, this.goal.width, this.goal.height);
            
            // Draw flag
            this.ctx.fillStyle = allRingsCollected ? '#27ae60' : '#95a5a6';
            this.ctx.fillRect(this.goal.x + this.goal.width, this.goal.y, 20, 15);
        }
        
        // Draw ball
        const gradient = this.ctx.createRadialGradient(
            this.ball.x - 4, this.ball.y - 4, 0,
            this.ball.x, this.ball.y, this.ball.radius
        );
        gradient.addColorStop(0, '#3498db');
        gradient.addColorStop(1, '#2980b9');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Ball highlight
        this.ctx.fillStyle = '#ecf0f1';
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x - 4, this.ball.y - 4, 3, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Draw pause overlay
        if (this.paused) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            this.ctx.fillStyle = '#ecf0f1';
            this.ctx.font = '24px Courier New';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('PAUSED', this.width/2, this.height/2);
        }
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    restart() {
        this.level = 1;
        this.lives = 3;
        this.gameOver = false;
        this.paused = false;
        
        document.getElementById('level').textContent = this.level;
        document.getElementById('lives').textContent = this.lives;
        
        this.loadLevel(this.level);
    }
    
    togglePause() {
        if (!this.gameOver) {
            this.paused = !this.paused;
        }
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    window.game = new BounceGame();
});

// Handle window focus/blur for auto-pause
window.addEventListener('blur', () => {
    if (window.game && !window.game.gameOver) {
        window.game.paused = true;
    }
});
