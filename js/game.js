// Initialize core canvas elements and context window
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Instantiate game system components
const gameMap = new GameMap();
const playerSpawn = gameMap.getTilePosition(2) || { x: 40, y: 40 };
const player = new Player(playerSpawn.x, playerSpawn.y, gameMap);

// Global arrays to maintain game states
let waves = [];
let enemies = [];
let gameActive = true;
let hasWon = false;

// Create 3 enemy guards with custom patrol pathway patterns
// Coordinates correspond to grid array columns and rows
enemies.push(new Enemy([
    { x: 3, y: 3 }, { x: 6, y: 3 }, { x: 6, y: 5 }, { x: 3, y: 5 }
], gameMap));

enemies.push(new Enemy([
    { x: 13, y: 1 }, { x: 18, y: 1 }, { x: 18, y: 3 }, { x: 13, y: 3 }
], gameMap));

enemies.push(new Enemy([
    { x: 9, y: 9 }, { x: 9, y: 12 }, { x: 2, y: 12 }, { x: 2, y: 9 }
], gameMap));


// Keyboard Event Handling (Grid-aligned movement steps)
window.addEventListener('keydown', (e) => {
    if (!gameActive) {
        if (e.key === 'r' || e.key === 'R') resetGame();
        return;
    }

    let dx = 0;
    let dy = 0;

    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            dy = -gameMap.tileSize;
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            dy = gameMap.tileSize;
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            dx = -gameMap.tileSize;
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            dx = gameMap.tileSize;
            break;
    }

    if (dx !== 0 || dy !== 0) {
        player.move(dx, dy, waves);
        checkWinCondition();
    }
});

// Mouse Event Handling (Throwing distraction sound stones)
canvas.addEventListener('mousedown', (e) => {
    if (!gameActive) return;

    // Calculate mouse click relative coordinates inside canvas borders
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Generate a massive, slow-expanding distinctive red distraction sonar wave ring
    // Arguments: x, y, maxRadius, speed, color base
    waves.push(new SoundWave(mouseX, mouseY, 450, 2.5, 'rgba(255, 51, 51, '));
});


// Core Verification Routines
function checkWinCondition() {
    const playerCol = Math.floor((player.x + 20) / gameMap.tileSize);
    const playerRow = Math.floor((player.y + 20) / gameMap.tileSize);

    // Target tile coordinate check matching '3' (The Exit Block)
    if (gameMap.grid[playerRow][playerCol] === 3) {
        gameActive = false;
        hasWon = true;
    }
}

function checkLossCondition() {
    const pX = player.x + 20;
    const pY = player.y + 20;

    for (let enemy of enemies) {
        const eX = enemy.x + 20;
        const eY = enemy.y + 20;

        const dx = pX - eX;
        const dy = pY - eY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Radial bounding overlapping check
        if (distance < player.radius + enemy.radius) {
            gameActive = false;
        }
    }
}

function resetGame() {
    const spawn = gameMap.getTilePosition(2);
    player.x = spawn.x;
    player.y = spawn.y;
    waves = [];
    
    // Reset enemy paths
    enemies.forEach(enemy => {
        enemy.currentPathIndex = 0;
        enemy.x = enemy.path[0].x * gameMap.tileSize;
        enemy.y = enemy.path[0].y * gameMap.tileSize;
        enemy.state = 'PATROL';
        enemy.speed = enemy.baseSpeed;
    });

    gameActive = true;
    hasWon = false;
}

// Visual Text Overlay Screen Rendering Engine
function drawOverlayMessage(title, subtitle, color) {
    ctx.fillStyle = 'rgba(13, 13, 17, 0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.font = 'bold 2.5rem sans-serif';
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 10);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '1.1rem sans-serif';
    ctx.fillText(subtitle, canvas.width / 2, canvas.height / 2 + 30);
}

// Core Game Loop Execution Loop (Iterates at 60 FPS refresh cycles)
function gameLoop() {
    // 1. Clear background surface to perfect pitch black canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (gameActive) {
        // 2. State Upgrades
        waves.forEach(wave => wave.update());
        enemies.forEach(enemy => enemy.update(waves));
        
        // Remove inactive decayed waves to optimize performance memory pipelines
        waves = waves.filter(wave => wave.active);

        checkLossCondition();

        // 3. Coordinate Rendering passes
        gameMap.draw(ctx, waves);
        enemies.forEach(enemy => enemy.draw(ctx, waves));
        player.draw(ctx, waves);
        waves.forEach(wave => wave.draw(ctx));
    } else {
        // Handle post-game overlay screen presentations
        if (hasWon) {
            drawOverlayMessage('MISSION ACCOMPLISHED', 'You escaped the grid successfully! Press [ R ] to restart.', '#00ffcc');
        } else {
            drawOverlayMessage('SIGNAL LOST', 'An enemy unit captured you. Press [ R ] to retry.', '#ef4444');
        }
    }

    requestAnimationFrame(gameLoop);
}

// Ignition bootstrap step sequence
gameLoop();