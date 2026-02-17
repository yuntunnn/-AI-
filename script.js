const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const finalScoreElement = document.getElementById('final-score');
const gameOverScreen = document.getElementById('game-over');
const bossScreen = document.getElementById('boss-screen');
const gameContainer = document.getElementById('game-container');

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
    const rand = Math.random();
    let type, emoji;

    // 60% Fish, 20% Bug, 10% Heart, 10% Bomb
    if (rand < 0.6) {
        type = 'fish';
        emoji = '🐟';
    } else if (rand < 0.8) {
        type = 'bug';
        emoji = '👾';
    } else if (rand < 0.9) {
        type = 'heart';
        emoji = '❤️';
    } else {
        type = 'bomb';
        emoji = '💣';
    }

    const item = {
        x: Math.random() * (GAME_WIDTH - 30),
        y: -30,
        width: 30,
        height: 30,
        type: type,
        emoji: emoji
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

    // Difficulty Progression & Background Change
    if (score < 10) {
        itemSpeed = 3;
        spawnRate = 60;
        gameContainer.className = ''; // Reset
    } else if (score < 20) {
        itemSpeed = 5;
        spawnRate = 45;
        gameContainer.className = 'level-2'; // Yellow Blink
    } else {
        itemSpeed = 8;
        spawnRate = 30;
        gameContainer.className = 'level-3'; // Red Blink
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
            } else if (items[i].type === 'heart') {
                lives++;
                livesElement.textContent = lives;
                items.splice(i, 1);
            } else if (items[i].type === 'bomb') {
                lives--;
                livesElement.textContent = lives;
                if (lives <= 0) {
                    gameOver();
                    return;
                }
                items.splice(i, 1);
            } else {
                // Bug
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
            // Other items (heart, bomb, bug) just disappear if missed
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