class Snake {
  constructor(canvas) {
    // Canvas setup
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.gridSize = 20;

    // Game state
    this.snake = [{ x: 5, y: 5 }];
    this.direction = "right";
    this.nextDirection = "right"; // Buffer for next direction
    this.food = null; // Will be set in startGame
    this.score = 0;
    this.gameLoop = null;
    this.gameSpeed = 200;
    this.baseSpeed = 200;
    this.isGameOver = true; // Start as game over until first game starts
    this.isPaused = false;
    this.isGameStarted = false;
    this.obstacles = [];
    this.level = 1;
    this.soundEnabled = true;

    // Initialize sound elements
    this.eatSound = document.getElementById("eatSound");
    this.gameOverSound = document.getElementById("gameOverSound");
    this.backgroundMusic = document.getElementById("backgroundMusic");
    this.backgroundMusic.volume = 0.3; // Lower background music volume

    this.setupEventListeners();

    // Draw initial state to show the game board
    requestAnimationFrame(() => this.draw());
  }

  setupEventListeners() {
    // Handle keyboard events
    document.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault(); // Prevent page scrolling
        if (this.isGameStarted) {
          this.togglePause();
        }
        return;
      }

      // Only process arrow keys if game is active and not paused
      if (this.isGameStarted && !this.isPaused && !this.isGameOver) {
        switch (e.key) {
          case "ArrowUp":
            if (this.direction !== "down") this.nextDirection = "up";
            break;
          case "ArrowDown":
            if (this.direction !== "up") this.nextDirection = "down";
            break;
          case "ArrowLeft":
            if (this.direction !== "right") this.nextDirection = "left";
            break;
          case "ArrowRight":
            if (this.direction !== "left") this.nextDirection = "right";
            break;
        }
      }
    });

    document.getElementById("startButton").addEventListener("click", () => {
      this.startGame();
    });

    // Add sound toggle listener
    document.getElementById("soundToggle").addEventListener("click", () => {
      this.soundEnabled = !this.soundEnabled;
      document.getElementById("soundToggle").textContent = this.soundEnabled
        ? "🔊"
        : "🔈";

      if (!this.soundEnabled) {
        this.backgroundMusic.pause();
      } else if (!this.isGameOver) {
        this.backgroundMusic.play();
      }
    });
  }

  generateRandomPosition() {
    const x =
      Math.floor(Math.random() * (this.canvas.width / this.gridSize - 4)) + 2;
    const y =
      Math.floor(Math.random() * (this.canvas.height / this.gridSize - 4)) + 2;
    return { x, y };
  }

  generateFood() {
    let x, y;
    let validPosition = false;

    while (!validPosition) {
      x = Math.floor(Math.random() * (this.canvas.width / this.gridSize));
      y = Math.floor(Math.random() * (this.canvas.height / this.gridSize));

      // Check if position overlaps with obstacles or snake
      validPosition =
        !this.obstacles.some((obs) => obs.x === x && obs.y === y) &&
        !this.snake.some((segment) => segment.x === x && segment.y === y);
    }

    // 20% de probabilidad de que sea una manzana dorada
    const isGolden = Math.random() < 0.2;

    return { x, y, isGolden };
  }

  generateObstacles() {
    this.obstacles = [];

    switch (this.level) {
      case 1:
        // Nivel 1: Sin obstáculos
        this.obstacles = [];
        break;
      case 2:
        // Nivel 2: Solo obstáculos centrales
        this.obstacles = [
          { x: 9, y: 9 },
          { x: 10, y: 9 },
          { x: 9, y: 10 },
          { x: 10, y: 10 },
        ];
        break;

      case 3:
        // Nivel 3: 4 obstáculos distribuidos
        this.obstacles = [
          { x: 5, y: 5 },
          { x: 14, y: 5 },
          { x: 5, y: 14 },
          { x: 14, y: 14 },
        ];
        break;

      case 4:
        // Nivel 4: 6 obstáculos aleatorios
        for (let i = 0; i < 50 && this.obstacles.length < 6; i++) {
          const pos = this.generateRandomPosition();

          // Verificar que no esté cerca de la posición inicial de la serpiente
          const farFromStart = !(pos.x < 7 && pos.y < 7);

          // Verificar que no se superponga con otros obstáculos
          const noOverlap = !this.obstacles.some(
            (obs) => Math.abs(obs.x - pos.x) < 2 && Math.abs(obs.y - pos.y) < 2
          );

          if (farFromStart && noOverlap) {
            this.obstacles.push(pos);
          }
        }
        break;

      default:
        // Niveles superiores: generar 6 obstáculos aleatorios
        for (let i = 0; i < 50 && this.obstacles.length < 6; i++) {
          const pos = this.generateRandomPosition();

          // Verificar que no esté cerca de la posición inicial de la serpiente
          const farFromStart = !(pos.x < 7 && pos.y < 7);

          // Verificar que no se superponga con otros obstáculos
          const noOverlap = !this.obstacles.some(
            (obs) => Math.abs(obs.x - pos.x) < 2 && Math.abs(obs.y - pos.y) < 2
          );

          if (farFromStart && noOverlap) {
            this.obstacles.push(pos);
          }
        }
        break;
    }
  }

  update() {
    if (this.isGameOver || this.isPaused) return;

    // Update direction from buffer
    this.direction = this.nextDirection;

    const head = { ...this.snake[0] };

    switch (this.direction) {
      case "up":
        head.y--;
        break;
      case "down":
        head.y++;
        break;
      case "left":
        head.x--;
        break;
      case "right":
        head.x++;
        break;
    }

    // Check for collisions with walls
    if (
      head.x < 0 ||
      head.x >= this.canvas.width / this.gridSize ||
      head.y < 0 ||
      head.y >= this.canvas.height / this.gridSize
    ) {
      this.gameOver();
      return;
    }

    // Check for collisions with self
    if (
      this.snake.some((segment) => segment.x === head.x && segment.y === head.y)
    ) {
      this.gameOver();
      return;
    }

    // Check for collisions with obstacles
    if (
      this.obstacles.some(
        (obstacle) => obstacle.x === head.x && obstacle.y === head.y
      )
    ) {
      this.gameOver();
      return;
    }

    this.snake.unshift(head);

    // Check if snake ate food
    if (head.x === this.food.x && head.y === this.food.y) {
      // Las manzanas doradas dan 50 puntos, las normales 10
      this.score += this.food.isGolden ? 50 : 10;
      document.getElementById("score").textContent = this.score;

      // Reset speed and create new level every 200 points
      if (this.score % 200 === 0) {
        this.level++;
        // Reset snake to initial size and position
        this.snake = [{ x: 5, y: 5 }];
        this.direction = "right";
        this.nextDirection = "right";
        // Update speed using the updateSpeed method
        this.updateSpeed();
        this.restartGameLoop();
        // Generate new obstacles
        this.generateObstacles();
        // Generate new food position
        this.food = this.generateFood();
        // Flash screen effect
        this.ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      } else {
        this.food = this.generateFood();

        // Play eat sound
        if (this.soundEnabled) {
          this.eatSound.currentTime = 0;
          this.eatSound.play();
        }

        // Increase speed every 50 points, but reset at 200
        if (this.score % 50 === 0) {
          this.updateSpeed();
          this.restartGameLoop();
        }
      }
    } else {
      this.snake.pop();
    }
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw snake body
    this.snake.forEach((segment, index) => {
      if (index === 0) {
        // Draw snake head
        this.drawSnakeHead(segment.x, segment.y);
      } else {
        // Draw body segment
        this.ctx.fillStyle = "#45a049";
        this.ctx.fillRect(
          segment.x * this.gridSize,
          segment.y * this.gridSize,
          this.gridSize - 1,
          this.gridSize - 1
        );
      }
    });

    // Draw obstacles
    this.obstacles.forEach((obstacle) => {
      this.drawObstacle(obstacle.x, obstacle.y);
    });

    // Draw apple food
    this.drawApple(this.food.x, this.food.y, this.food.isGolden);

    if (this.isGameOver) {
      this.ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      this.ctx.font = "30px Arial";
      this.ctx.textAlign = "center";
      this.ctx.fillText(
        "¡Juego Terminado!",
        this.canvas.width / 2,
        this.canvas.height / 2
      );
    }
  }

  gameOver() {
    this.isGameOver = true;
    this.isPaused = false;
    clearInterval(this.gameLoop);
    document.getElementById("startButton").textContent = "Jugar de Nuevo";
    document.getElementById("pauseOverlay").classList.add("hidden");

    if (this.soundEnabled) {
      this.backgroundMusic.pause();
      this.eatSound.pause();
      this.backgroundMusic.currentTime = 0;
      this.gameOverSound.play();
    }
  }

  drawSnakeHead(x, y) {
    const centerX = x * this.gridSize + this.gridSize / 2;
    const centerY = y * this.gridSize + this.gridSize / 2;

    // Draw the main head square
    this.ctx.fillStyle = "#4CAF50";
    this.ctx.fillRect(
      x * this.gridSize,
      y * this.gridSize,
      this.gridSize - 1,
      this.gridSize - 1
    );

    // Draw eyes based on direction
    this.ctx.fillStyle = "black";
    const eyeSize = this.gridSize / 6;
    let eye1X, eye1Y, eye2X, eye2Y;
    let tongueStartX, tongueStartY, tongue1X, tongue1Y, tongue2X, tongue2Y;

    switch (this.direction) {
      case "right":
        eye1X = centerX + 2;
        eye1Y = centerY - 4;
        eye2X = centerX + 2;
        eye2Y = centerY + 4;
        tongueStartX = centerX + this.gridSize / 2 - 1;
        tongueStartY = centerY;
        tongue1X = tongueStartX + 4;
        tongue1Y = tongueStartY - 2;
        tongue2X = tongueStartX + 4;
        tongue2Y = tongueStartY + 2;
        break;
      case "left":
        eye1X = centerX - 2;
        eye1Y = centerY - 4;
        eye2X = centerX - 2;
        eye2Y = centerY + 4;
        tongueStartX = centerX - this.gridSize / 2 + 1;
        tongueStartY = centerY;
        tongue1X = tongueStartX - 4;
        tongue1Y = tongueStartY - 2;
        tongue2X = tongueStartX - 4;
        tongue2Y = tongueStartY + 2;
        break;
      case "up":
        eye1X = centerX - 4;
        eye1Y = centerY - 2;
        eye2X = centerX + 4;
        eye2Y = centerY - 2;
        tongueStartX = centerX;
        tongueStartY = centerY - this.gridSize / 2 + 1;
        tongue1X = tongueStartX - 2;
        tongue1Y = tongueStartY - 4;
        tongue2X = tongueStartX + 2;
        tongue2Y = tongueStartY - 4;
        break;
      case "down":
        eye1X = centerX - 4;
        eye1Y = centerY + 2;
        eye2X = centerX + 4;
        eye2Y = centerY + 2;
        tongueStartX = centerX;
        tongueStartY = centerY + this.gridSize / 2 - 1;
        tongue1X = tongueStartX - 2;
        tongue1Y = tongueStartY + 4;
        tongue2X = tongueStartX + 2;
        tongue2Y = tongueStartY + 4;
        break;
    }

    // Draw eyes
    this.ctx.beginPath();
    this.ctx.arc(eye1X, eye1Y, eyeSize, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(eye2X, eye2Y, eyeSize, 0, Math.PI * 2);
    this.ctx.fill();

    // Draw tongue
    this.ctx.strokeStyle = "#ff0000";
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(tongueStartX, tongueStartY);
    this.ctx.lineTo(tongue1X, tongue1Y);
    this.ctx.moveTo(tongueStartX, tongueStartY);
    this.ctx.lineTo(tongue2X, tongue2Y);
    this.ctx.stroke();
  }

  drawObstacle(x, y) {
    const brickColor = "#8B4513"; // Brown color for bricks
    const mortarColor = "#696969"; // Dark gray for mortar lines

    // Draw main brick
    this.ctx.fillStyle = brickColor;
    this.ctx.fillRect(
      x * this.gridSize,
      y * this.gridSize,
      this.gridSize - 1,
      this.gridSize - 1
    );

    // Draw mortar pattern
    this.ctx.strokeStyle = mortarColor;
    this.ctx.lineWidth = 1;

    // Horizontal mortar line
    this.ctx.beginPath();
    this.ctx.moveTo(x * this.gridSize, y * this.gridSize + this.gridSize / 2);
    this.ctx.lineTo(
      x * this.gridSize + this.gridSize - 1,
      y * this.gridSize + this.gridSize / 2
    );
    this.ctx.stroke();

    // Vertical mortar line
    this.ctx.beginPath();
    this.ctx.moveTo(x * this.gridSize + this.gridSize / 2, y * this.gridSize);
    this.ctx.lineTo(
      x * this.gridSize + this.gridSize / 2,
      y * this.gridSize + this.gridSize - 1
    );
    this.ctx.stroke();
  }

  drawApple(x, y, isGolden) {
    const centerX = x * this.gridSize + this.gridSize / 2;
    const centerY = y * this.gridSize + this.gridSize / 2;
    const size = this.gridSize - 2;

    // Draw main apple body with golden gradient if it's a golden apple
    if (isGolden) {
      const gradient = this.ctx.createRadialGradient(
        centerX - 2,
        centerY - 2,
        1,
        centerX,
        centerY,
        size / 2
      );
      gradient.addColorStop(0, "#FFD700"); // Dorado brillante
      gradient.addColorStop(1, "#DAA520"); // Dorado más oscuro
      this.ctx.fillStyle = gradient;
    } else {
      this.ctx.fillStyle = "#ff0000";
    }

    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2);
    this.ctx.fill();

    // Add sparkle effect for golden apples
    if (isGolden) {
      this.ctx.fillStyle = "#FFFFFF";
      this.ctx.beginPath();
      this.ctx.arc(centerX - 2, centerY - 2, 2, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // Draw apple stem
    this.ctx.strokeStyle = "#553311";
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(centerX, centerY - size / 2);
    this.ctx.lineTo(centerX + 2, centerY - size / 2 - 3);
    this.ctx.stroke();

    // Draw apple leaf
    this.ctx.fillStyle = "#4CAF50";
    this.ctx.beginPath();
    this.ctx.ellipse(
      centerX + 3,
      centerY - size / 2 - 2,
      3,
      2,
      Math.PI / 4,
      0,
      Math.PI * 2
    );
    this.ctx.fill();
  }

  updateSpeed() {
    // Reset speed at each new level (200 points)
    if (this.score % 200 === 0) {
      this.gameSpeed = this.baseSpeed;
      return;
    }

    // Calculate speed for current level progress
    const currentLevel = Math.floor(this.score / 200); // Get current level (0-based)
    const pointsInCurrentLevel = this.score - currentLevel * 200; // Get points in current level (0-199)

    // Calculate speed stage (0-3) based on points in current level
    // 0-49: stage 0 (base speed)
    // 50-99: stage 1 (20% faster)
    // 100-149: stage 2 (40% faster)
    // 150-199: stage 3 (60% faster)
    const speedStage = Math.floor(pointsInCurrentLevel / 50);

    // Apply speed reduction (each stage is 20% faster)
    this.gameSpeed = Math.max(50, this.baseSpeed * Math.pow(0.8, speedStage));
  }

  restartGameLoop() {
    clearInterval(this.gameLoop);
    this.gameLoop = setInterval(() => {
      this.update();
      this.draw();
    }, this.gameSpeed);
  }

  togglePause() {
    if (this.isGameOver || !this.gameLoop) return; // Don't pause if game is over or hasn't started

    const pauseOverlay = document.getElementById("pauseOverlay");

    if (!this.isPaused) {
      // Pause the game
      this.isPaused = true;
      clearInterval(this.gameLoop);
      if (this.soundEnabled) {
        this.backgroundMusic.pause();
      }
      pauseOverlay.classList.remove("hidden");
    } else {
      // Resume the game
      this.isPaused = false;
      this.gameLoop = setInterval(() => {
        this.update();
        this.draw();
      }, this.gameSpeed);
      if (this.soundEnabled) {
        this.backgroundMusic.play();
      }
      pauseOverlay.classList.add("hidden");
    }
  }

  startGame() {
    // Stop any existing game loop
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }

    // Reset game state
    this.snake = [{ x: 5, y: 5 }];
    this.direction = "right";
    this.nextDirection = "right";
    this.score = 0;
    this.isGameOver = false;
    this.level = 1;
    // Reset and update speed
    this.gameSpeed = this.baseSpeed;
    this.obstacles = [];
    this.isPaused = false;
    this.isGameStarted = true;
    document.getElementById("pauseOverlay").classList.add("hidden");
    document.getElementById("instructions").classList.add("hidden");

    // Generate obstacles
    this.generateObstacles();

    // Update UI
    document.getElementById("score").textContent = "0";
    document.getElementById("startButton").textContent = "Reiniciar";

    // Start background music if sound is enabled
    if (this.soundEnabled) {
      this.backgroundMusic.currentTime = 0;
      this.backgroundMusic.play();
    }

    // Generate first food
    this.food = this.generateFood();

    // Start the game loop
    this.gameLoop = setInterval(() => {
      if (!this.isPaused && !this.isGameOver) {
        this.update();
        this.draw();
      }
    }, this.gameSpeed);
  }
}

// Initialize the game when the window loads
window.addEventListener("load", () => {
  const canvas = document.getElementById("gameCanvas");
  const game = new Snake(canvas);
  game.draw(); // Draw initial state
});
