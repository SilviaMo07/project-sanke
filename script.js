const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const finalScoreElement = document.getElementById('final-score');
const gameOverScreen = document.getElementById('game-over');
const startScreen = document.getElementById('start-screen');
const restartBtn = document.getElementById('restart-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');

// Game settings
const GRID_SIZE = 20;
const CELL_SIZE = 20;
const CANVAS_SIZE = 400;

canvas.width = CANVAS_SIZE;
canvas.height = CANVAS_SIZE;

// Game state
let snake = [{ x: 200, y: 200 }];
let direction = { x: 0, y: 0 };
let food = { x: 0, y: 0 };
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gamePaused = false;
let gameLoop;

// Initialize high score display
highScoreElement.textContent = highScore;

// Generate random food position
function generateFood() {
    food.x = Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)) * GRID_SIZE;
    food.y = Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)) * GRID_SIZE;
    
    // Make sure food doesn't spawn on snake
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            return;
        }
    }
}

// Draw functions
function drawCell(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, CELL_SIZE - 2, CELL_SIZE - 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, CELL_SIZE - 2, CELL_SIZE - 2);
}

function drawSnake() {
    snake.forEach((segment, index) => {
        const centerX = segment.x + CELL_SIZE / 2;
        const centerY = segment.y + CELL_SIZE / 2;
        
        if (index === 0) {
            // Cat head
            ctx.fillStyle = '#ff9500'; // Orange
            ctx.fillRect(segment.x + 2, segment.y + 2, CELL_SIZE - 4, CELL_SIZE - 4);
            
            // Cat ears
            ctx.fillStyle = '#ff9500';
            ctx.beginPath();
            ctx.moveTo(centerX - 6, segment.y + 4);
            ctx.lineTo(centerX - 2, segment.y + 8);
            ctx.lineTo(centerX - 4, segment.y + 8);
            ctx.closePath();
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(centerX + 6, segment.y + 4);
            ctx.lineTo(centerX + 2, segment.y + 8);
            ctx.lineTo(centerX + 4, segment.y + 8);
            ctx.closePath();
            ctx.fill();
            
            // Cat eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(centerX - 4, centerY - 2, 2, 3);
            ctx.fillRect(centerX + 2, centerY - 2, 2, 3);
            
            // Cat nose
            ctx.fillStyle = '#ff69b4';
            ctx.beginPath();
            ctx.arc(centerX, centerY + 2, 1.5, 0, 2 * Math.PI);
            ctx.fill();
            
            // Cat mouth
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY + 3);
            ctx.lineTo(centerX - 2, centerY + 5);
            ctx.moveTo(centerX, centerY + 3);
            ctx.lineTo(centerX + 2, centerY + 5);
            ctx.stroke();
        } else {
            // Cat body segments
            ctx.fillStyle = '#ff9500'; // Orange
            ctx.fillRect(segment.x + 2, segment.y + 2, CELL_SIZE - 4, CELL_SIZE - 4);
            
            // Add some pattern/whiskers on body
            if (index % 3 === 0) {
                ctx.fillStyle = '#ffb347'; // Lighter orange
                ctx.fillRect(segment.x + 4, segment.y + 4, CELL_SIZE - 8, CELL_SIZE - 8);
            }
        }
    });
}

function drawFood() {
    const centerX = food.x + CELL_SIZE / 2;
    const centerY = food.y + CELL_SIZE / 2;
    const radius = CELL_SIZE / 2 - 2;
    
    // Mouse body (gray)
    ctx.fillStyle = '#808080';
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();
    
    // Mouse inner body (lighter gray)
    ctx.fillStyle = '#a0a0a0';
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 3, 0, 2 * Math.PI);
    ctx.fill();
    
    // Mouse ears
    ctx.fillStyle = '#808080';
    ctx.beginPath();
    ctx.arc(centerX - 4, centerY - 4, 3, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX + 4, centerY - 4, 3, 0, 2 * Math.PI);
    ctx.fill();
    
    // Mouse eyes
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(centerX - 2, centerY - 1, 1, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX + 2, centerY - 1, 1, 0, 2 * Math.PI);
    ctx.fill();
    
    // Mouse nose
    ctx.fillStyle = '#ff69b4';
    ctx.beginPath();
    ctx.arc(centerX, centerY + 2, 1.5, 0, 2 * Math.PI);
    ctx.fill();
    
    // Mouse tail
    ctx.strokeStyle = '#808080';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX + radius - 2, centerY);
    ctx.quadraticCurveTo(centerX + radius + 3, centerY + 2, centerX + radius + 5, centerY);
    ctx.stroke();
}

function clearCanvas() {
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
}

// Game logic
function updateSnake() {
    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };
    
    snake.unshift(head);
    
    // Check if food eaten
    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreElement.textContent = score;
        generateFood();
        
        // Update high score
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
    } else {
        snake.pop();
    }
}

function checkCollision() {
    const head = snake[0];
    
    // Wall collision
    if (head.x < 0 || head.x >= CANVAS_SIZE || head.y < 0 || head.y >= CANVAS_SIZE) {
        return true;
    }
    
    // Self collision
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

function gameOver() {
    gameRunning = false;
    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
    clearInterval(gameLoop);
}

function resetGame() {
    snake = [{ x: 200, y: 200 }];
    direction = { x: 0, y: 0 };
    score = 0;
    scoreElement.textContent = score;
    gameRunning = false;
    gamePaused = false;
    gameOverScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    generateFood();
    clearCanvas();
    if (gameLoop) clearInterval(gameLoop);
}

function startGame() {
    if (gameRunning) return;
    
    gameRunning = true;
    gamePaused = false;
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    generateFood();
    
    gameLoop = setInterval(() => {
        if (!gamePaused) {
            updateSnake();
            
            if (checkCollision()) {
                gameOver();
                return;
            }
            
            clearCanvas();
            drawFood();
            drawSnake();
        }
    }, 150);
}

// Direction handling
const directions = {
    'ArrowUp': { x: 0, y: -GRID_SIZE },
    'ArrowDown': { x: 0, y: GRID_SIZE },
    'ArrowLeft': { x: -GRID_SIZE, y: 0 },
    'ArrowRight': { x: GRID_SIZE, y: 0 },
    'w': { x: 0, y: -GRID_SIZE },
    'W': { x: 0, y: -GRID_SIZE },
    's': { x: 0, y: GRID_SIZE },
    'S': { x: 0, y: GRID_SIZE },
    'a': { x: -GRID_SIZE, y: 0 },
    'A': { x: -GRID_SIZE, y: 0 },
    'd': { x: GRID_SIZE, y: 0 },
    'D': { x: GRID_SIZE, y: 0 }
};

document.addEventListener('keydown', (e) => {
    // Prevent default behavior for arrow keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'W', 'a', 'A', 's', 'S', 'd', 'D'].includes(e.key)) {
        e.preventDefault();
    }
    
    const key = e.key;
    
    if (directions[key]) {
        const newDirection = directions[key];
        
        // Prevent reverse direction (only if snake is moving)
        const canChangeDirection = direction.x === 0 && direction.y === 0 || 
                                   direction.x !== -newDirection.x && direction.y !== -newDirection.y;
        
        if (canChangeDirection) {
            direction = newDirection;
            
            // Start game automatically when a direction key is pressed
            if (!gameRunning) {
                startGame();
            }
        }
    }
});

// Button handlers
restartBtn.addEventListener('click', () => {
    resetGame();
    setTimeout(startGame, 100);
});

resetBtn.addEventListener('click', resetGame);

pauseBtn.addEventListener('click', () => {
    if (gameRunning) {
        gamePaused = !gamePaused;
        pauseBtn.textContent = gamePaused ? 'Reanudar' : 'Pausa';
    }
});

// Touch control buttons
const btnUp = document.getElementById('btn-up');
const btnDown = document.getElementById('btn-down');
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');

function handleDirectionButton(newDirection) {
    const canChangeDirection = direction.x === 0 && direction.y === 0 || 
                               direction.x !== -newDirection.x && direction.y !== -newDirection.y;
    
    if (canChangeDirection) {
        direction = newDirection;
        
        if (!gameRunning) {
            startGame();
        }
    }
}

btnUp.addEventListener('touchstart', (e) => {
    e.preventDefault();
    handleDirectionButton({ x: 0, y: -GRID_SIZE });
});

btnUp.addEventListener('click', (e) => {
    e.preventDefault();
    handleDirectionButton({ x: 0, y: -GRID_SIZE });
});

btnDown.addEventListener('touchstart', (e) => {
    e.preventDefault();
    handleDirectionButton({ x: 0, y: GRID_SIZE });
});

btnDown.addEventListener('click', (e) => {
    e.preventDefault();
    handleDirectionButton({ x: 0, y: GRID_SIZE });
});

btnLeft.addEventListener('touchstart', (e) => {
    e.preventDefault();
    handleDirectionButton({ x: -GRID_SIZE, y: 0 });
});

btnLeft.addEventListener('click', (e) => {
    e.preventDefault();
    handleDirectionButton({ x: -GRID_SIZE, y: 0 });
});

btnRight.addEventListener('touchstart', (e) => {
    e.preventDefault();
    handleDirectionButton({ x: GRID_SIZE, y: 0 });
});

btnRight.addEventListener('click', (e) => {
    e.preventDefault();
    handleDirectionButton({ x: GRID_SIZE, y: 0 });
});

// Initial setup
generateFood();
clearCanvas();
drawFood();
drawSnake();

