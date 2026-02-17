const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const finalScoreElement = document.getElementById('final-score');
const gameOverScreen = document.getElementById('game-over');
const bossScreen = document.getElementById('boss-screen');

// Game Config
const GAME_WIDTH = 400;
const GAME_HEIGHT = 600;
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

let gameRunning = false;
let score = 0;
let lives = 6;
let animationId;
let isBossMode = false;

// Player
const player = {
    x: GAME_WIDTH / 2 - 20,
    y: GAME_HEIGHT - 60,
    width: 40,
    height: 40,
    speed: 5,
    emoji: '🧑‍💻'
};

// Items (Fish and Bugs)
let items = [];
let itemSpeed = 3;
let spawnRate = 60; // Frames
let frameCount = 0;

// Inputs
const keys = {
    ArrowLeft: false,
    ArrowRight: false
};

// Event Listeners
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        keys[e.key] = true;
    }
    if (e.key === 'Escape') {
        toggleBossMode();
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        keys[e.key] = false;
    }
});

function toggleBossMode() {
    isBossMode = !isBossMode;
    if (isBossMode) {
        bossScreen.classList.remove('hidden');
        // Pause game logic if running, but keep state
        if (gameRunning) {
            cancelAnimationFrame(animationId);
        }
    } else {
        bossScreen.classList.add('hidden');
        if (gameRunning) {
            gameLoop();
        }
    }
}

function spawnItem() {
    const type = Math.random() > 0.3 ? 'fish' : 'bug'; // 70% fish, 30% bugs
    const item = {
        x: Math.random() * (GAME_WIDTH - 30),
        y: -30,
        width: 30,
        height: 30,
        type: type,
        emoji: type === 'fish' ? '🐟' : '👾'
    };
    items.push(item);
}

function update() {
    // Player Movement
    if (keys.ArrowLeft && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys.ArrowRight && player.x < GAME_WIDTH - player.width) {
        player.x += player.speed;
    }

    // Difficulty Progression
    if (score < 10) {
        itemSpeed = 3;
        spawnRate = 60;
    } else if (score < 20) {
        itemSpeed = 5;
        spawnRate = 45;
    } else {
        itemSpeed = 8;
        spawnRate = 30;
    }

    // Spawn Items
    frameCount++;
    if (frameCount % spawnRate === 0) {
        spawnItem();
    }

    // Update Items
    for (let i = items.length - 1; i >= 0; i--) {
        items[i].y += itemSpeed;

        // Collision Detection
        if (
            player.x < items[i].x + items[i].width &&
            player.x + player.width > items[i].x &&
            player.y < items[i].y + items[i].height &&
            player.y + player.height > items[i].y
        ) {
            if (items[i].type === 'fish') {
                score++;
                scoreElement.textContent = score;
                items.splice(i, 1);
            } else {
                gameOver();
                return; // Stop update
            }
        } 
        // Remove if off screen
        else if (items[i].y > GAME_HEIGHT) {
            // If missed a fish, lose a life
            if (items[i].type === 'fish') {
                lives--;
                livesElement.textContent = lives;
                if (lives <= 0) {
                    gameOver();
                    return;
                }
            }
            items.splice(i, 1);
        }
    }
}

function draw() {
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw Player
    ctx.font = '30px Arial';
    ctx.fillText(player.emoji, player.x, player.y + 30);

    // Draw Items
    for (const item of items) {
        ctx.fillText(item.emoji, item.x, item.y + 30);
    }
}

function gameLoop() {
    if (!gameRunning || isBossMode) return;

    update();
    draw();
    
    if (gameRunning) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

function startGame() {
    gameRunning = true;
    score = 0;
    lives = 6;
    frameCount = 0;
    items = [];
    scoreElement.textContent = score;
    livesElement.textContent = lives;
    gameOverScreen.classList.add('hidden');
    gameLoop();
}

function gameOver() {
    gameRunning = false;
    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
    cancelAnimationFrame(animationId);
}

// Start immediately
startGame();