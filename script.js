const canvas = document.getElementById('gameCanvas');
const context = canvas.getContext('2d');
const currentScoreElem = document.getElementById('currentScore');
const highScoreElem = document.getElementById('highScore');
const livesElem = document.getElementById('lives');

let score = 0;
let highScore = localStorage.getItem('boxingHighScore') || 0;
let lives = 3;
highScoreElem.textContent = highScore;

const TARGET_TYPES = [
    { size: 60, score: 10, color: '#FF0000' }, // Red
    { size: 50, score: 20, color: '#00FF00' }, // Green
    { size: 40, score: 30, color: '#0000FF' }, // Blue
    { size: 30, score: 40, color: '#FFFF00' }, // Yellow
    { size: 20, score: 50, color: '#FF00FF' }  // Magenta
];

let targets = [];

function spawnTarget() {
    const typeIndex = Math.floor(Math.random() * TARGET_TYPES.length);
    const type = TARGET_TYPES[typeIndex];
    const x = Math.random() * (canvas.width - type.size);
    const y = Math.random() * (canvas.height - type.size);

    targets.push({ x, y, size: type.size, score: type.score, color: type.color, lifetime: 120 }); // 2 seconds lifetime
}

function update() {
    context.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = targets.length - 1; i >= 0; i--) {
        const target = targets[i];
        target.lifetime--;

        if (target.lifetime <= 0) {
            targets.splice(i, 1);
            continue;
        }

        context.fillStyle = target.color;
        context.fillRect(target.x, target.y, target.size, target.size);
    }

    requestAnimationFrame(update);
}

canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    let targetHit = false;

    for (let i = targets.length - 1; i >= 0; i--) {
        const target = targets[i];
        if (x >= target.x && x <= target.x + target.size && y >= target.y && y <= target.y + target.size) {
            score += target.score;
            currentScoreElem.textContent = score;
            targets.splice(i, 1);
            targetHit = true;
            break; // Hit one target at a time
        }
    }

    if (!targetHit) {
        lives--;
        livesElem.textContent = lives;
        if (lives <= 0) {
            endGame();
        }
    }
});

function endGame() {
    clearTimeout(spawner);
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('boxingHighScore', highScore);
        highScoreElem.textContent = highScore;
    }
    alert('Game Over! Your score is ' + score);
    // Reset for next game
    score = 0;
    lives = 3;
    currentScoreElem.textContent = score;
    livesElem.textContent = lives;
    targets = [];
    spawnRate = 2000;
    // To restart the game, the user can refresh the page.
}

let spawnRate = 2000;
const minSpawnRate = 500;
let spawner;

function scheduleNextSpawn() {
    if (lives <= 0) return;
    spawnTarget();
    if (spawnRate > minSpawnRate) {
        spawnRate *= 0.98; // Increase speed by 2% each time
    }
    spawner = setTimeout(scheduleNextSpawn, spawnRate);
}

function startGame() {
    score = 0;
    lives = 3;
    currentScoreElem.textContent = score;
    livesElem.textContent = lives;
    targets = [];
    spawnRate = 2000;
    scheduleNextSpawn();
    update();
}

startGame();
