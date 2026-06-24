class GameMap {
    constructor(tileSize = 40) {
        this.tileSize = tileSize;
        
        // 0 = Empty floor, 1 = Solid Wall, 2 = Player Spawn, 3 = Exit Portal
        // Map size: 20 columns x 15 rows (800x600 pixels total)
        this.grid = [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,2,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
            [1,1,1,0,0,1,0,1,1,1,1,1,0,1,0,1,1,1,0,1],
            [1,0,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1],
            [1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,1,0,1,1,1],
            [1,0,1,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1],
            [1,0,1,0,1,1,1,1,0,1,1,1,1,1,0,1,1,1,0,1],
            [1,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0,1,0,1],
            [1,1,1,1,1,0,0,1,1,1,1,0,0,1,1,1,0,1,0,1],
            [1,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1],
            [1,0,1,1,1,1,1,1,1,0,1,1,0,1,0,1,1,1,1,1],
            [1,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1,0,0,0,1],
            [1,0,1,0,1,0,1,0,1,1,1,0,1,1,1,1,0,1,0,1],
            [1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,1,3,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
        ];
        this.rows = this.grid.length;
        this.cols = this.grid[0].length;
    }

    // Helper to find specific tile coordinates (like where the player spawn '2' is)
    getTilePosition(tileType) {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.grid[r][c] === tileType) {
                    return { x: c * this.tileSize, y: r * this.tileSize };
                }
            }
        }
        return null;
    }

    // Checks if specific pixel coordinates hit a solid wall
    isWall(x, y) {
        const col = Math.floor(x / this.tileSize);
        const row = Math.floor(y / this.tileSize);

        // Out of bounds counts as a wall barrier
        if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) {
            return true;
        }
        return this.grid[row][col] === 1;
    }

    // Iterates through every tile and renders it ONLY if a sonar wave illuminates it
    draw(ctx, waves) {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const tileType = this.grid[r][c];
                
                // Skip empty floor tiles to keep the background pitch black
                if (tileType === 0 || tileType === 2) continue;

                const tileX = c * this.tileSize;
                const tileY = r * this.tileSize;
                
                // Center point of the tile to check wave distance accurately
                const centerX = tileX + this.tileSize / 2;
                const centerY = tileY + this.tileSize / 2;

                // Determine maximum illumination level from all active sonar waves
                let maxVisibility = 0;
                for (let wave of waves) {
                    const visibility = wave.illuminates(centerX, centerY);
                    if (visibility > maxVisibility) {
                        maxVisibility = visibility;
                    }
                }

                // If visible, draw the tile with dynamic opacity based on wave proximity
                if (maxVisibility > 0) {
                    ctx.save();
                    if (tileType === 1) {
                        // Wall: Dark Slate Blue outline block
                        ctx.fillStyle = `rgba(30, 41, 59, ${maxVisibility})`;
                        ctx.fillRect(tileX, tileY, this.tileSize, this.tileSize);
                        ctx.strokeStyle = `rgba(51, 65, 85, ${maxVisibility})`;
                        ctx.strokeRect(tileX, tileY, this.tileSize, this.tileSize);
                    } else if (tileType === 3) {
                        // Exit Portal: Glowing Green highlight block
                        ctx.fillStyle = `rgba(0, 255, 102, ${maxVisibility * 0.4})`;
                        ctx.fillRect(tileX, tileY, this.tileSize, this.tileSize);
                        ctx.strokeStyle = `rgba(0, 255, 102, ${maxVisibility})`;
                        ctx.strokeRect(tileX, tileY, this.tileSize, this.tileSize);
                    }
                    ctx.restore();
                }
            }
        }
    }
}