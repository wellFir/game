<template>
  <div class="game-page">
    <div class="header">
      <button class="back-button" @click="goHome">
        ← 返回主页
      </button>
      <h1>🐍 贪吃蛇</h1>
    </div>

    <div class="game-board">
      <div class="game-area">
        <div class="left-side">
          <div class="instructions">
            <h3>操作说明</h3>
            <p>↑ ↓ ← → 控制方向</p>
            <p>W A S D 也可以控制</p>
            <p>空格 暂停/继续</p>
          </div>
          <div class="board-wrapper">
            <canvas
              ref="canvas"
              :width="canvasWidth"
              :height="canvasHeight"
              class="game-canvas"
            ></canvas>
            <div v-if="game.gameOver" class="game-over-overlay">
              <h2>游戏结束</h2>
              <p>得分: {{ game.score }}</p>
              <button @click="resetGame">重新开始</button>
            </div>
          </div>
        </div>

        <div class="right-side">
          <div class="controls">
            <div class="control-group">
              <h3>等级选择</h3>
              <div class="level-selector">
                <button
                  v-for="level in 5"
                  :key="level"
                  :class="['level-btn', { active: game.level === level }]"
                  @click="setLevel(level)"
                >
                  等级 {{ level }}
                </button>
              </div>
            </div>

            <div class="control-group">
              <h3>游戏控制</h3>
              <div class="game-controls">
                <button
                  :class="['control-btn', 'start-btn']"
                  @click="startGame"
                  :disabled="!game.isPaused && !game.gameOver && hasStarted"
                >
                  {{ game.gameOver ? '开始游戏' : (hasStarted ? '继续' : '开始游戏') }}
                </button>
                <button
                  class="control-btn pause-btn"
                  @click="pauseGame"
                  :disabled="game.isPaused || game.gameOver || !hasStarted"
                >
                  暂停
                </button>
                <button class="control-btn reset-btn" @click="resetGame">
                  重置
                </button>
              </div>
            </div>

            <div class="control-group">
              <h3>得分</h3>
              <div class="score-display">{{ game.score }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { SnakeGame } from '../utils/snake.js'

export default {
  name: 'SnakePage',
  data() {
    return {
      game: new SnakeGame(),
      canvasWidth: 400,
      canvasHeight: 400,
      cellSize: 20,
      animationId: null,
      hasStarted: false
    }
  },
  mounted() {
    this.game.init();
    this.setupEventListeners();
    this.startGameLoop();
  },
  beforeUnmount() {
    this.removeEventListeners();
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  },
  methods: {
    goHome() {
      this.$router.push('/');
    },

    setupEventListeners() {
      this.handleKeyPress = this.handleKeyPress.bind(this);
      document.addEventListener('keydown', this.handleKeyPress);
    },

    removeEventListeners() {
      document.removeEventListener('keydown', this.handleKeyPress);
    },

    handleKeyPress(e) {
      if (!this.isActive || this.game.gameOver) return;

      switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          if (!this.game.isPaused) {
            if (!this.hasStarted) {
              this.hasStarted = true;
            }
            this.game.setDirection(0, -1);
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          if (!this.game.isPaused) {
            if (!this.hasStarted) {
              this.hasStarted = true;
            }
            this.game.setDirection(0, 1);
          }
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          if (!this.game.isPaused) {
            if (!this.hasStarted) {
              this.hasStarted = true;
            }
            this.game.setDirection(-1, 0);
          }
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          if (!this.game.isPaused) {
            if (!this.hasStarted) {
              this.hasStarted = true;
            }
            this.game.setDirection(1, 0);
          }
          break;
        case ' ':
          e.preventDefault();
          this.togglePause();
          break;
      }
    },

    setLevel(level) {
      this.game.setLevel(level);
    },

    startGame() {
      if (this.game.gameOver) {
        this.resetGame();
      }
      if (!this.hasStarted) {
        this.game.start();
        this.hasStarted = true;
      }
      this.game.isPaused = false;
    },

    pauseGame() {
      this.game.isPaused = true;
    },

    togglePause() {
      if (this.game.gameOver || !this.hasStarted) return;
      this.game.isPaused = !this.game.isPaused;
    },

    resetGame() {
      this.game.init();
      this.hasStarted = false;
      this.draw();
    },

    startGameLoop() {
      const gameLoop = (time) => {
        this.game.update(time);
        this.draw();
        this.animationId = requestAnimationFrame(gameLoop);
      };
      this.animationId = requestAnimationFrame(gameLoop);
    },

    draw() {
      const ctx = this.$refs.canvas.getContext('2d');
      const state = this.game.getBoardState();

      // 清空画布
      ctx.fillStyle = '#111';
      ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

      // 绘制网格
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 0.5;
      for (let i = 0; i <= this.game.boardSize; i++) {
        ctx.beginPath();
        ctx.moveTo(i * this.cellSize, 0);
        ctx.lineTo(i * this.cellSize, this.canvasHeight);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * this.cellSize);
        ctx.lineTo(this.canvasWidth, i * this.cellSize);
        ctx.stroke();
      }

      // 绘制游戏元素
      for (let y = 0; y < state.length; y++) {
        for (let x = 0; x < state[y].length; x++) {
          const cell = state[y][x];
          if (cell !== 0) {
            const pixelX = x * this.cellSize;
            const pixelY = y * this.cellSize;

            switch(cell) {
              case 1: // 蛇身
                ctx.fillStyle = '#4CAF50';
                ctx.fillRect(pixelX + 1, pixelY + 1, this.cellSize - 2, this.cellSize - 2);
                break;
              case 2: // 食物
                ctx.fillStyle = '#FF5722';
                ctx.beginPath();
                ctx.arc(
                  pixelX + this.cellSize / 2,
                  pixelY + this.cellSize / 2,
                  this.cellSize / 2 - 2,
                  0,
                  Math.PI * 2
                );
                ctx.fill();
                break;
              case 3: // 蛇头
                ctx.fillStyle = '#2E7D32';
                ctx.fillRect(pixelX + 1, pixelY + 1, this.cellSize - 2, this.cellSize - 2);

                // 绘制眼睛
                ctx.fillStyle = '#FFF';
                const eyeSize = 3;
                const eyeOffset = 5;

                // 根据方向确定眼睛位置
                let eye1X, eye1Y, eye2X, eye2Y;
                if (this.game.direction.x === 1) { // 向右
                  eye1X = pixelX + this.cellSize - eyeOffset;
                  eye1Y = pixelY + eyeOffset;
                  eye2X = pixelX + this.cellSize - eyeOffset;
                  eye2Y = pixelY + this.cellSize - eyeOffset;
                } else if (this.game.direction.x === -1) { // 向左
                  eye1X = pixelX + eyeOffset;
                  eye1Y = pixelY + eyeOffset;
                  eye2X = pixelX + eyeOffset;
                  eye2Y = pixelY + this.cellSize - eyeOffset;
                } else if (this.game.direction.y === 1) { // 向下
                  eye1X = pixelX + eyeOffset;
                  eye1Y = pixelY + this.cellSize - eyeOffset;
                  eye2X = pixelX + this.cellSize - eyeOffset;
                  eye2Y = pixelY + this.cellSize - eyeOffset;
                } else { // 向上或静止
                  eye1X = pixelX + eyeOffset;
                  eye1Y = pixelY + eyeOffset;
                  eye2X = pixelX + this.cellSize - eyeOffset;
                  eye2Y = pixelY + eyeOffset;
                }

                ctx.beginPath();
                ctx.arc(eye1X, eye1Y, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(eye2X, eye2Y, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                break;
            }
          }
        }
      }

      // 如果游戏还没开始，显示提示
      if (!this.hasStarted && !this.game.gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
        ctx.fillStyle = '#FFF';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('按方向键开始游戏', this.canvasWidth / 2, this.canvasHeight / 2);
      }
    }
  }
}
</script>

<style scoped>
.game-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
}

.header {
  text-align: center;
  color: white;
  margin-bottom: 30px;
  position: relative;
  width: 100%;
  max-width: 1200px;
}

.back-button {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255, 255, 255, 0.2);
  color: black;
  border: none;
  padding: 10px 20px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: bold;
  transition: all 0.3s;
  backdrop-filter: blur(10px);
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-50%) translateX(-2px);
}

.header h1 {
  font-size: 2.5rem;
  margin: 0;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

.game-board {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  width: 100%;
}

.game-area {
  display: flex;
  gap: 30px;
  align-items: flex-start;
}

.left-side {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.right-side {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 250px;
}

.board-wrapper {
  position: relative;
}

.game-canvas {
  border: 2px solid #333;
  border-radius: 5px;
  background: #000;
}

.controls {
  display: flex;
  flex-direction: column;
  gap: 15px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.control-group h3 {
  margin: 0;
  color: #333;
  font-size: 1rem;
  border-bottom: 2px solid #667eea;
  padding-bottom: 5px;
}

.level-selector {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.level-btn {
  padding: 8px 15px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
}

.level-btn:hover {
  background: #f0f0f0;
  transform: translateX(2px);
}

.level-btn.active {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

.game-controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.control-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
}

.start-btn {
  background: #4CAF50;
  color: white;
}

.start-btn:hover:not(:disabled) {
  background: #45a049;
  transform: translateX(2px);
}

.pause-btn {
  background: #ff9800;
  color: white;
}

.pause-btn:hover:not(:disabled) {
  background: #e68900;
  transform: translateX(2px);
}

.reset-btn {
  background: #f44336;
  color: white;
}

.reset-btn:hover:not(:disabled) {
  background: #da190b;
  transform: translateX(2px);
}

.control-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.score-display {
  font-size: 1.5rem;
  font-weight: bold;
  color: #333;
  text-align: center;
  background: #f0f0f0;
  padding: 10px;
  border-radius: 5px;
  border: 2px solid #667eea;
}

.instructions {
  background: rgba(0, 0, 0, 0.05);
  padding: 15px;
  border-radius: 10px;
  font-size: 0.9rem;
  min-width: 150px;
}

.instructions h3 {
  margin: 0 0 10px 0;
  color: #333;
}

.instructions p {
  margin: 5px 0;
  color: #666;
}

.game-over-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  border-radius: 5px;
  z-index: 10;
}

.game-over-overlay h2 {
  font-size: 2rem;
  margin-bottom: 20px;
}

.game-over-overlay p {
  font-size: 1.2rem;
  margin-bottom: 30px;
}

.game-over-overlay button {
  padding: 12px 30px;
  font-size: 1.1rem;
  border: none;
  border-radius: 25px;
  background: #4CAF50;
  color: white;
  cursor: pointer;
  transition: all 0.3s;
}

.game-over-overlay button:hover {
  background: #45a049;
  transform: translateY(-2px);
}

@media (max-width: 900px) {
  .game-area {
    flex-direction: column;
    align-items: center;
  }

  .right-side {
    width: 100%;
    max-width: 400px;
  }
}
</style>