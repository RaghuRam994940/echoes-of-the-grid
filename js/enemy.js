class Enemy {
    constructor(path, map) {
        this.path = path; // Array of grid coordinates e.g. [{x: 5, y: 2}, {x: 8, y: 2}]
        this.map = map;
        this.currentPathIndex = 0;
        
        // Convert initial grid position to actual canvas pixels
        this.x = path[0].x * map.tileSize;
        this.y = path[0].y * map.tileSize;
        
        this.radius = 12;
        this.baseSpeed = 1.0;
        this.speed = this.baseSpeed;

        // State Machine management variables
        this.state = 'PATROL'; // PATROL, INVESTIGATE
        this.targetX = this.x;
        this.targetY = this.y;
        this.investigateTimer = 0;
    }

    // Listen to expanding sonar waves to determine if a state shift is triggered
    listenForDistractions(waves) {
        const centerX = this.x + 20;
        const centerY = this.y + 20;

        for (let wave of waves) {
            // If hit by a secondary wave (like clicking to throw a stone)
            if (wave.colorBase.includes('255, 51, 51') || wave.maxRadius > 300) {
                if (wave.illuminates(centerX, centerY) > 0.1) {
                    // Alerted! Pivot target focus to look at the center wave epicenter
                    this.state = 'INVESTIGATE';
                    this.targetX = Math.floor(wave.x / 40) * 40;
                    this.targetY = Math.floor(wave.y / 40) * 40;
                    this.investigateTimer = 300; // Stay alert for 3 seconds (180 frames)
                    this.speed = this.baseSpeed * 1.3; // Move slightly faster when alerted
                }
            }
        }
    }

    update(waves) {
        this.listenForDistractions(waves);

        const centerX = this.x + 20;
        const centerY = this.y + 20;
        
        let destinationX = this.targetX;
        let destinationY = this.targetY;

        if (this.state === 'PATROL') {
            // Target the current designated index node in the patrol list array
            const currentWaypoint = this.path[this.currentPathIndex];
            destinationX = currentWaypoint.x * this.map.tileSize;
            destinationY = currentWaypoint.y * this.map.tileSize;

            // Arrived at checkpoint node? Move target goal to next path element index
            if (this.x === destinationX && this.y === destinationY) {
                this.currentPathIndex = (this.currentPathIndex + 1) % this.path.length;
            }
        } else if (this.state === 'INVESTIGATE') {
            // If enemy reached the noise epicenter point, count down its suspicion meter
            if (this.x === destinationX && this.y === destinationY) {
                this.investigateTimer--;
                if (this.investigateTimer <= 0) {
                    // Lose interest and return back safely to standard patrol loops
                    this.state = 'PATROL';
                    this.speed = this.baseSpeed;
                }
                return; // Stand still while investigating
            }
        }

        // Move linearly towards designated frame target destination steps
        if (this.x < destinationX) this.x = Math.min(this.x + this.speed, destinationX);
        if (this.x > destinationX) this.x = Math.max(this.x - this.speed, destinationX);
        if (this.y < destinationY) this.y = Math.min(this.y + this.speed, destinationY);
        if (this.y > destinationY) this.y = Math.max(this.y - this.speed, destinationY);
    }

    // Render the enemy guard ONLY if illuminated by an active expanding wave ring
    draw(ctx, waves) {
        const centerX = this.x + 20;
        const centerY = this.y + 20;

        let maxVisibility = 0;
        for (let wave of waves) {
            const visibility = wave.illuminates(centerX, centerY);
            if (visibility > maxVisibility) {
                maxVisibility = visibility;
            }
        }

        if (maxVisibility > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(centerX, centerY, this.radius, 0, Math.PI * 2);
            
            // Dynamic coloration alert shift: Crimson Red if investigating, soft Magenta if patrolling
            ctx.fillStyle = this.state === 'INVESTIGATE' 
                ? `rgba(239, 68, 68, ${maxVisibility})` 
                : `rgba(217, 70, 239, ${maxVisibility})`;
                
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.state === 'INVESTIGATE' ? '#ef4444' : '#d946ef';
            ctx.fill();
            ctx.closePath();
            ctx.restore();
        }
    }
}