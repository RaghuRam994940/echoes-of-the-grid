class SoundWave {
    constructor(x, y, maxRadius, speed, color = 'rgba(0, 255, 204, ') {
        this.x = x;
        this.y = y;
        this.currentRadius = 0;
        this.maxRadius = maxRadius;
        this.speed = speed;
        this.colorBase = color; // Expects trailing comma for dynamic alpha assignment
        this.active = true;
    }

    // Expand the wave outward frame by frame
    update() {
        if (!this.active) return;

        this.currentRadius += this.speed;
        if (this.currentRadius >= this.maxRadius) {
            this.active = false; // Kill wave when it exceeds boundary limits
        }
    }

    // Draws the thin expanding ring line on the canvas
    draw(ctx) {
        if (!this.active) return;

        // Calculate opacity fading out as radius nears its max limit
        const lifeRatio = 1 - (this.currentRadius / this.maxRadius);
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.currentRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `${this.colorBase}${lifeRatio * 0.5})`; // Max opacity 0.5
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.closePath();
    }

    /**
     * Checks if a point in space is illuminated by this specific wave ripple line.
     * Uses Euclidean distance: d = sqrt((x2-x1)^2 + (y2-y1)^2)
     */
    illuminates(targetX, targetY) {
        if (!this.active) return 0;

        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Check if target is close to the current perimeter edge of the wave ripple
        const thickness = 25; // How wide the illuminated border front is
        if (distance >= this.currentRadius - thickness && distance <= this.currentRadius) {
            // Return brightness value based on wave life intensity
            const lifeRatio = 1 - (this.currentRadius / this.maxRadius);
            return lifeRatio; 
        }

        return 0;
    }
}