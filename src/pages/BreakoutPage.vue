<template>
  <div class="game-page">
    <div class="header">
      <button class="back-button" @click="goHome">
        ← 返回主页
      </button>
      <h1>🎮 弹珠打砖块</h1>
    </div>

    <div class="game-board">
      <div class="left-side">
        <div class="instructions">
          <h3>操作说明</h3>
          <p>← → 左右移动挡板</p>
          <p>空格 发射弹珠/暂停</p>
          <p>A/D 也可以控制挡板</p>
          <p>打碎所有砖块获胜</p>
        </div>
        <div class="canvas-wrapper">
          <canvas
            ref="canvas"
            :width="game.canvasWidth"
            :height="game.canvasHeight"
            class="game-canvas"
          ></canvas>
          <div v-if="gameState.gameOver" class="game-over-overlay">
            <h2>游戏结束</h2>
            <p>最终得分: {{ gameState.score }}</p>
            <button @click="resetGame">重新开始</button>
          </div>
          <div v-if="gameState.gameWon" class="game-won-overlay">
            <h2>🎉 恭喜获胜！</h2>
            <p>最终得分: {{ gameState.score }}</p>
            <button @click="resetGame">再玩一次</button>
          </div>
          <div v-if="gameState.isPaused && !gameState.gameOver && !gameState.gameWon" class="pause-overlay">
            <h2>游戏暂停</h2>
            <p>按空格键继续</p>
          </div>
        </div>
      </div>

      <div class="right-side">
        <div class="controls">
          <div class="control-group">
            <h3>游戏信息</h3>
            <div class="info-display">
              <span class="info-label">得分:</span>
              <span class="info-value">{{ gameState.score }}</span>
            </div>
            <div class="info-display">
              <span class="info-label">生命:</span>
              <span class="info-value">{{ gameState.lives }}</span>
            </div>
            <div class="info-display">
              <span class="info-label">难度:</span>
              <span class="info-value">{{ game.getLevelName() }}</span>
            </div>
            <div class="info-display">
              <span class="info-label">速度:</span>
              <span class="info-value">{{ ballSpeed }}</span>
            </div>
          </div>

          <div class="control-group">
            <h3>难度选择</h3>
            <div class="level-selector">
              <button
                :class="['level-btn', { active: gameState.currentLevel === 'easy' }]"
                @click="setLevel('easy')"
              >
                低级
              </button>
              <button
                :class="['level-btn', { active: gameState.currentLevel === 'medium' }]"
                @click="setLevel('medium')"
              >
                中级
              </button>
              <button
                :class="['level-btn', { active: gameState.currentLevel === 'hard' }]"
                @click="setLevel('hard')"
              >
                高级
              </button>
            </div>
          </div>

          <div class="control-group">
            <h3>游戏控制</h3>
            <div class="game-controls">
              <button
                v-if="gameState.ball.attached && !gameState.gameOver && !gameState.gameWon"
                class="control-btn start-btn"
                @click="startGame"
              >
                发射弹珠
              </button>
              <button
                v-else
                class="control-btn pause-btn"
                @click="togglePause"
              >
                {{ gameState.isPaused ? '继续' : '暂停' }}
              </button>
              <button class="control-btn reset-btn" @click="resetGame">
                重新开始
              </button>
            </div>
          </div>

          <div class="control-group">
            <h3>游戏提示</h3>
            <div class="tips">
              <p>💡 弹珠击中挡板边缘会产生更陡的角度</p>
              <p>💡 不同颜色砖块分值不同</p>
              <p>💡 上层砖块需要击打两次</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { Breakout } from '../utils/breakout.js'

export default {
  name: 'BreakoutPage',
  data() {
    return {
      game: new Breakout(),
      animationId: null
    }
  },
  computed: {
    gameState() {
      return this.game.getGameState();
    },
    ballSpeed() {
      return this.gameState.ballSpeed;
    }
  },
  mounted() {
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

    setLevel(level) {
      this.game.setLevel(level);
    },

    startGame() {
      this.game.startGame();
    },

    togglePause() {
      this.game.togglePause();
    },

    resetGame() {
      this.game.resetGame();
    },

    setupEventListeners() {
      this.handleKeyPress = this.handleKeyPress.bind(this);
      this.handleKeyUp = this.handleKeyUp.bind(this);
      document.addEventListener('keydown', this.handleKeyPress);
      document.addEventListener('keyup', this.handleKeyUp);
    },

    removeEventListeners() {
      document.removeEventListener('keydown', this.handleKeyPress);
      document.removeEventListener('keyup', this.handleKeyUp);
    },

    handleKeyPress(e) {
      if (this.gameState.gameOver || this.gameState.gameWon) return;

      switch(e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          this.game.movePaddleLeft();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          this.game.movePaddleRight();
          break;
        case ' ':
          e.preventDefault();
          if (this.gameState.ball.attached) {
            this.startGame();
          } else {
            this.togglePause();
          }
          break;
      }
    },

    handleKeyUp(e) {
      switch(e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          this.game.stopPaddleLeft();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          this.game.stopPaddleRight();
          break;
      }
    },

    startGameLoop() {
      let lastTime = 0;
      const gameLoop = (currentTime) => {
        const deltaTime = currentTime - lastTime;
        lastTime = currentTime;

        this.game.update(deltaTime);
        this.draw();
        this.animationId = requestAnimationFrame(gameLoop);
      };
      this.animationId = requestAnimationFrame(gameLoop);
    },

    draw() {
      const ctx = this.$refs.canvas.getContext('2d');

      // 清空画布
      ctx.fillStyle = '#2c3e50';
      ctx.fillRect(0, 0, this.game.canvasWidth, this.game.canvasHeight);

      // 绘制砖块
      this.gameState.bricks.forEach(brick => {
        ctx.fillStyle = brick.color;
        ctx.fillRect(brick.x, brick.y, brick.width, brick.height);

        // 绘制砖块边框
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.strokeRect(brick.x, brick.y, brick.width, brick.height);

        // 如果砖块需要多次击打，显示裂纹效果
        if (brick.hits > 1) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
          ctx.fillRect(brick.x + brick.width / 3, brick.y, 2, brick.height);
          ctx.fillRect(brick.x + 2 * brick.width / 3, brick.y, 2, brick.height);
        }
      });

      // 绘制挡板
      ctx.fillStyle = '#34495e';
      ctx.fillRect(this.gameState.paddle.x, this.gameState.paddle.y, this.gameState.paddle.width, this.gameState.paddle.height);
      ctx.strokeStyle = '#2c3e50';
      ctx.lineWidth = 2;
      ctx.strokeRect(this.gameState.paddle.x, this.gameState.paddle.y, this.gameState.paddle.width, this.gameState.paddle.height);

      // 绘制弹珠
      ctx.beginPath();
      ctx.arc(this.gameState.ball.x, this.gameState.ball.y, this.gameState.ball.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#e74c3c';
      ctx.fill();
      ctx.strokeStyle = '#c0392b';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 如果弹珠附着在挡板上，绘制发射指示线
      if (this.gameState.ball.attached) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(this.gameState.ball.x, this.gameState.ball.y);
        ctx.lineTo(this.gameState.ball.x, this.gameState.ball.y - 100);
        ctx.stroke();
        ctx.setLineDash([]);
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
  gap: 30px;
  align-items: flex-start;
  width: 100%;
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

.canvas-wrapper {
  position: relative;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.game-canvas {
  display: block;
  border: 3px solid #2c3e50;
  border-radius: 10px;
  background: #2c3e50;
}

.game-over-overlay,
.game-won-overlay,
.pause-overlay {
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
  border-radius: 10px;
}

.game-won-overlay {
  background: rgba(39, 174, 96, 0.9);
}

.pause-overlay {
  background: rgba(52, 152, 219, 0.8);
}

.game-over-overlay h2,
.game-won-overlay h2,
.pause-overlay h2 {
  font-size: 2rem;
  margin-bottom: 10px;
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

.info-display {
  display: flex;
  justify-content: space-between;
  padding: 5px 10px;
  background: #f8f9fa;
  border-radius: 5px;
  border: 1px solid #dee2e6;
}

.info-label {
  font-weight: bold;
  color: #666;
}

.info-value {
  color: #333;
  font-weight: bold;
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
  cursor: pointer;
  transition: all 0.2s;
  font-weight: bold;
}

.start-btn {
  background: #27ae60;
  color: white;
}

.start-btn:hover {
  background: #2ecc71;
}

.pause-btn {
  background: #f39c12;
  color: white;
}

.pause-btn:hover {
  background: #e67e22;
}

.reset-btn {
  background: #e74c3c;
  color: white;
}

.reset-btn:hover {
  background: #c0392b;
}

.tips {
  font-size: 0.9rem;
  color: #666;
  line-height: 1.5;
}

.tips p {
  margin: 5px 0;
}

@media (max-width: 900px) {
  .game-board {
    flex-direction: column;
    align-items: center;
  }

  .right-side {
    width: 100%;
    max-width: 400px;
  }
}
</style>