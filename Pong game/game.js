const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game constants
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 80;
const BALL_SIZE = 16;
const PLAYER_X = 20;
const AI_X = canvas.width - PLAYER_X - PADDLE_WIDTH;
const PADDLE_SPEED = 8;
const AI_SPEED = 5;

// State
let playerY = canvas.height / 2 - PADDLE_HEIGHT / 2;
let aiY = canvas.height / 2 - PADDLE_HEIGHT / 2;
let ball = {
    x: canvas.width / 2 - BALL_SIZE / 2,
    y: canvas.height / 2 - BALL_SIZE / 2,
    vx: Math.random() > 0.5 ? 5 : -5,
    vy: (Math.random() * 4) - 2
};

// Mouse controls for player
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    let mouseY = e.clientY - rect.top;
    playerY = mouseY - PADDLE_HEIGHT / 2;
    // Clamp paddle within canvas
    playerY = Math.max(0, Math.min(canvas.height - PADDLE_HEIGHT, playerY));
});

// Main game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Ball movement and collision
function update() {
    // Ball movement
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Top/bottom wall collision
    if (ball.y <= 0 || ball.y + BALL_SIZE >= canvas.height) {
        ball.vy *= -1;
        ball.y = Math.max(0, Math.min(canvas.height - BALL_SIZE, ball.y));
    }

    // Paddle collision (Player)
    if (
        ball.x <= PLAYER_X + PADDLE_WIDTH &&
        ball.y + BALL_SIZE >= playerY &&
        ball.y <= playerY + PADDLE_HEIGHT
    ) {
        ball.vx *= -1.07; // Slight speed up & direction change
        ball.x = PLAYER_X + PADDLE_WIDTH;
        // Add some "spin" based on where it hit the paddle
        let hitPos = (ball.y + BALL_SIZE / 2) - (playerY + PADDLE_HEIGHT / 2);
        ball.vy += hitPos * 0.14;
    }

    // Paddle collision (AI)
    if (
        ball.x + BALL_SIZE >= AI_X &&
        ball.y + BALL_SIZE >= aiY &&
        ball.y <= aiY + PADDLE_HEIGHT
    ) {
        ball.vx *= -1.07;
        ball.x = AI_X - BALL_SIZE;
        let hitPos = (ball.y + BALL_SIZE / 2) - (aiY + PADDLE_HEIGHT / 2);
        ball.vy += hitPos * 0.14;
    }

    // Left/right wall (score reset)
    if (ball.x < 0 || ball.x + BALL_SIZE > canvas.width) {
        resetBall();
    }

    // AI paddle movement: follow ball, with speed limit
    let aiTarget = ball.y + BALL_SIZE / 2 - PADDLE_HEIGHT / 2;
    if (aiY < aiTarget) {
        aiY += AI_SPEED;
        aiY = Math.min(aiY, aiTarget, canvas.height - PADDLE_HEIGHT);
    } else if (aiY > aiTarget) {
        aiY -= AI_SPEED;
        aiY = Math.max(aiY, aiTarget, 0);
    }
}

// Reset ball to center after score
function resetBall() {
    ball.x = canvas.width / 2 - BALL_SIZE / 2;
    ball.y = canvas.height / 2 - BALL_SIZE / 2;
    ball.vx = (Math.random() > 0.5 ? 5 : -5);
    ball.vy = (Math.random() * 4) - 2;
}

// Drawing code
function draw() {
    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Middle line
    ctx.strokeStyle = "#444";
    ctx.setLineDash([12, 18]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw paddles
    ctx.fillStyle = "#fff";
    ctx.fillRect(PLAYER_X, playerY, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.fillRect(AI_X, aiY, PADDLE_WIDTH, PADDLE_HEIGHT);

    // Draw ball
    ctx.fillStyle = "#0ff";
    ctx.fillRect(ball.x, ball.y, BALL_SIZE, BALL_SIZE);
}

// Start game
gameLoop();