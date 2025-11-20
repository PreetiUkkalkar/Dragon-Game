// Game State Variables
let score = 0;
let highScore = localStorage.getItem('dragonGameHighScore') || 0;
let cross = true;
let gameStarted = false;
let gamePaused = false;
let gameEnded = false;
let collisionCheckInterval = null;
let obstacleSpeedIncrease = 0;

// Audio Elements
const audiogo = new Audio('gameover.mp3');
const audiogame = new Audio('gamemusic.mp3');
audiogame.loop = true;

// DOM Elements
const dino = document.getElementsByClassName('dino')[0];
const obstacle = document.getElementsByClassName('obstacle')[0];
const gameOver = document.getElementById('gameOver');
const startScreen = document.getElementById('startScreen');
const pauseScreen = document.getElementById('pauseScreen');
const gameContainer = document.getElementsByClassName('gameContainer')[0];
const scoreValue = document.getElementById('scoreValue');
const highScoreValue = document.getElementById('highScoreValue');
const finalScoreDisplay = document.getElementById('finalScore');
const highScoreText = document.getElementById('highScoreText');

// Initialize High Score Display
highScoreValue.textContent = highScore;
highScoreText.textContent = highScore;

// Start Game Function
function startGame() {
    gameStarted = true;
    gameEnded = false;
    gamePaused = false;
    score = 0;
    cross = true;
    obstacleSpeedIncrease = 0;
    
    // Hide start screen
    startScreen.classList.add('hidden');
    
    // Reset positions
    dino.style.left = '52px';
    dino.style.bottom = '50px';
    obstacle.style.animationDuration = '5s';
    obstacle.classList.add('obstacleAni');
    gameOver.style.visibility = 'hidden';
    
    // Update score display
    updateScore(0);
    
    // Start game music
    audiogame.currentTime = 0;
    audiogame.play();
    
    // Start collision detection
    collisionCheckInterval = setInterval(checkCollision, 100);
}

// Pause/Resume Game
function togglePause() {
    if (!gameStarted || gameEnded) return;
    
    gamePaused = !gamePaused;
    
    if (gamePaused) {
        pauseScreen.style.visibility = 'visible';
        obstacle.style.animationPlayState = 'paused';
        audiogame.pause();
        clearInterval(collisionCheckInterval);
    } else {
        pauseScreen.style.visibility = 'hidden';
        obstacle.style.animationPlayState = 'running';
        audiogame.play();
        collisionCheckInterval = setInterval(checkCollision, 100);
    }
}

// Restart Game
function restartGame() {
    // Reset game over state
    gameEnded = false;
    gameOver.style.visibility = 'hidden';
    
    // Stop audio
    audiogo.pause();
    audiogo.currentTime = 0;
    audiogame.pause();
    audiogame.currentTime = 0;
    
    // Clear interval
    if (collisionCheckInterval) {
        clearInterval(collisionCheckInterval);
    }
    
    // Reset obstacle animation
    obstacle.classList.remove('obstacleAni');
    void obstacle.offsetWidth; // Trigger reflow
    
    // Start new game
    setTimeout(() => {
        startGame();
    }, 100);
}

// Keyboard Controls
document.onkeydown = function (e) {
    if (!gameStarted && (e.keyCode === 32 || e.keyCode === 38)) {
        // Start game with SPACE or UP arrow
        e.preventDefault();
        startGame();
        return;
    }
    
    if (!gameStarted || gamePaused || gameEnded) {
        // Pause toggle
        if (e.keyCode === 80) {
            togglePause();
        }
        // Restart game
        if (e.keyCode === 82 && gameEnded) {
            restartGame();
        }
        return;
    }
    
    // Jump (UP or SPACE)
    if (e.keyCode === 38 || e.keyCode === 32) {
        e.preventDefault();
        if (!dino.classList.contains('animateDino')) {
            dino.classList.add('animateDino');
            createParticles(dino, 'jump');
            
            setTimeout(() => {
                dino.classList.remove('animateDino');
            }, 600);
        }
    }
    
    // Move Right
    if (e.keyCode === 39) {
        let dinoX = parseInt(window.getComputedStyle(dino, null).getPropertyValue('left'));
        let newPos = dinoX + 112;
        if (newPos < window.innerWidth - 150) {
            dino.style.left = newPos + "px";
        }
    }
    
    // Move Left
    if (e.keyCode === 37) {
        let dinoX = parseInt(window.getComputedStyle(dino, null).getPropertyValue('left'));
        let newPos = dinoX - 112;
        if (newPos > 0) {
            dino.style.left = newPos + "px";
        }
    }
    
    // Pause (P key)
    if (e.keyCode === 80) {
        togglePause();
    }
    
    // Restart (R key)
    if (e.keyCode === 82 && gameEnded) {
        restartGame();
    }
};

// Click to Start
startScreen.addEventListener('click', () => {
    if (!gameStarted) {
        startGame();
    }
});

// Collision Detection
function checkCollision() {
    if (gamePaused || gameEnded) return;
    
    let dx = parseInt(window.getComputedStyle(dino, null).getPropertyValue('left'));
    let dy = parseInt(window.getComputedStyle(dino, null).getPropertyValue('top'));
    let ox = parseInt(window.getComputedStyle(obstacle, null).getPropertyValue('left'));
    let oy = parseInt(window.getComputedStyle(obstacle, null).getPropertyValue('top'));
    
    let offsetX = Math.abs(dx - ox);
    let offsetY = Math.abs(dy - oy);
    
    // Collision detected
    if (offsetX < 73 && offsetY < 52) {
        endGame();
    }
    // Score update
    else if (offsetX < 145 && cross) {
        score += 1;
        updateScore(score);
        cross = false;
        
        // Increase difficulty every 5 points
        if (score % 5 === 0) {
            increaseDifficulty();
        }
        
        setTimeout(() => {
            cross = true;
        }, 1000);
    }
}

// End Game Function
function endGame() {
    gameEnded = true;
    
    // Show game over screen
    gameOver.style.visibility = 'visible';
    finalScoreDisplay.textContent = score;
    
    // Stop obstacle
    obstacle.classList.remove('obstacleAni');
    
    // Shake effect
    gameContainer.classList.add('shake');
    setTimeout(() => {
        gameContainer.classList.remove('shake');
    }, 500);
    
    // Create collision particles
    createParticles(dino, 'collision');
    
    // Stop collision checking
    clearInterval(collisionCheckInterval);
    
    // Play game over sound
    audiogo.play();
    
    // Stop game music after delay
    setTimeout(() => {
        audiogo.pause();
        audiogame.pause();
    }, 2000);
    
    // Update high score
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('dragonGameHighScore', highScore);
        highScoreValue.textContent = highScore;
        highScoreText.textContent = highScore;
    }
}

// Update Score Display
function updateScore(newScore) {
    scoreValue.textContent = newScore;
}

// Increase Difficulty
function increaseDifficulty() {
    let currentDuration = parseFloat(window.getComputedStyle(obstacle, null).getPropertyValue('animation-duration'));
    let newDuration = Math.max(currentDuration - 0.3, 2); // Minimum 2s
    obstacle.style.animationDuration = newDuration + 's';
    
    // Visual feedback for difficulty increase
    gameContainer.style.filter = 'hue-rotate(10deg)';
    setTimeout(() => {
        gameContainer.style.filter = 'hue-rotate(0deg)';
    }, 300);
}

// Particle Effects
function createParticles(element, type) {
    const particleContainer = document.getElementById('particleContainer');
    const rect = element.getBoundingClientRect();
    const particleCount = type === 'collision' ? 20 : 8;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const angle = (Math.PI * 2 * i) / particleCount;
        const velocity = type === 'collision' ? 100 : 50;
        const offsetX = Math.cos(angle) * velocity;
        const offsetY = Math.sin(angle) * velocity;
        
        particle.style.left = (rect.left + rect.width / 2) + 'px';
        particle.style.top = (rect.top + rect.height / 2) + 'px';
        particle.style.background = type === 'collision' ? '#ff6b6b' : '#ffd93d';
        
        particleContainer.appendChild(particle);
        
        setTimeout(() => {
            particle.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
        }, 10);
        
        setTimeout(() => {
            particle.remove();
        }, 800);
    }
}
