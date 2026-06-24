class Player {
    constructor(x, y, map) {
        this.x = x;
        this.y = y;
        this.map = map;
        this.radius = 12; // Player visual size radius
        this.speed = 40;  // Matches the exact map.tileSize for grid-to-grid movement
    }

    // Attempt to move the player by a specified pixel delta offset
    move(dx, dy, waves) {
        const nextX = this.x + dx;
        const nextY = this.y + dy;

        // Check wall boundary array maps before executing a positional update
        // We check the center of the player position plus a buffer step size
        if (!this.map.isWall(nextX + 20, nextY + 20)) {
            this.x = nextX;
            this.y = nextY;
            
            // Generate a crisp, structural sonar wave ring on every successful step taken
            waves.push(new SoundWave(this.x + 20, this.y + 20, 300, 4));
            return true;
        }
        return false;
    }

    // Render the player node ONLY if at least one sonar circle is intersecting it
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

        // Always grant slight visibility to the player node so the user isn't fully lost
        const finalVisibility = Math.max(0.15, maxVisibility);

        ctx.save();
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 255, 204, ${finalVisibility})`;
        ctx.shadowBlur = maxVisibility > 0 ? 12 : 0;
        ctx.shadowColor = '#00ffcc';
        ctx.fill();
        ctx.closePath();
        ctx.restore();
    }
}