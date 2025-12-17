<template>
  <div class="game-page">
    <div class="header">
      <button class="back-button" @click="goHome">
        ← 返回主页
      </button>
      <h1>🎮 2048</h1>
    </div>

    <div class="game-container">
      <div class="left-side">

        <div class="game-board">
          <div class="score-display">
            <div class="score-item">
              <span class="label">得分:</span>
              <span class="value">{{ score }}</span>
            </div>
            <div class="score-item">
              <span class="label">最大:</span>
              <span class="value">{{ maxTile }}</span>
            </div>
          </div>

          <div class="game-grid">
            <div
              v-for="(row, rowIndex) in grid"
              :key="rowIndex"
              class="grid-row"
            >
              <div
                v-for="(cell, colIndex) in row"
                :key="colIndex"
                class="tile"
                :class="getTileClass(cell)"
                :style="getTileStyle(cell)"
              >
                <span v-if="cell !== 0" class="tile-number">{{ cell }}</span>
              </div>
            </div>
          </div>

          <div v-if="game.gameOver" class="game-over-overlay">
            <h2>游戏结束！</h2>
            <p>最终得分: {{ score }}</p>
            <p>最大数字: {{ maxTile }}</p>
            <button @click="restartGame" class="restart-button">重新开始</button>
          </div>

          <div v-if="game.gameWon && !game.gameOver" class="game-won-overlay">
            <h2>🎉 恭喜获胜！</h2>
            <p>你达到了2048！</p>
            <p>得分: {{ score }}</p>
            <button @click="continueGame" class="continue-button">继续游戏</button>
            <button @click="restartGame" class="restart-button">重新开始</button>
          </div>
        </div>
      </div>

      <div class="right-side">
        <div class="controls">
          <div class="control-group">
            <h3>游戏控制</h3>
            <div class="game-controls">
              <button class="control-btn undo-btn" @click="undoMove" :disabled="!canUndo">
                ↶ 撤销
              </button>
              <button class="control-btn restart-btn" @click="restartGame">
                ⟲ 重新开始
              </button>
            </div>
          </div>

          <div class="control-group">
            <h3>游戏信息</h3>
            <div class="game-info">
              <div class="info-item">
                <span class="info-label">移动次数:</span>
                <span class="info-value">{{ moveCount }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">空格子:</span>
                <span class="info-value">{{ emptyCells }}</span>
              </div>
            </div>
          </div>

          <div class="control-group">
            <h3>游戏提示</h3>
            <div class="tips">
              <p>💡 优先合并大数字</p>
              <p>💡 保持大数字在角落</p>
              <p>💡 创建递减序列</p>
              <p>💡 避免填满棋盘</p>
            </div>
          </div>

          <div class="control-group">
            <h3>键盘快捷键</h3>
            <div class="shortcuts">
              <div class="shortcut-item">
                <span class="key">↑</span>
                <span>上移</span>
              </div>
              <div class="shortcut-item">
                <span class="key">↓</span>
                <span>下移</span>
              </div>
              <div class="shortcut-item">
                <span class="key">←</span>
                <span>左移</span>
              </div>
              <div class="shortcut-item">
                <span class="key">→</span>
                <span>右移</span>
              </div>
              <div class="shortcut-item">
                <span class="key">W/A/S/D</span>
                <span>WASD控制</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { Game2048 } from '../utils/game2048.js'

export default {
  name: 'Game2048Page',
  data() {
    return {
      game: new Game2048(),
      canUndo: false
    }
  },
  computed: {
    grid() {
      return this.game.getGridState().grid;
    },
    score() {
      return this.game.getGridState().score;
    },
    maxTile() {
      return this.game.getMaxTile();
    },
    moveCount() {
      return this.game.getGridState().moveCount;
    },
    emptyCells() {
      return this.game.getEmptyCellCount();
    }
  },
  mounted() {
    this.setupEventListeners();
  },
  beforeUnmount() {
    this.removeEventListeners();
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
      if (this.game.gameOver && !this.game.gameWon) return;

      switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          this.move('up');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          this.move('down');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          this.move('left');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          this.move('right');
          break;
      }
    },

    move(direction) {
      const moved = this.game.move(direction);
      if (moved) {
        this.canUndo = true; // 简化版本，假设移动后可撤销
      }
    },

    undoMove() {
      // 简化版本，暂不支持真正的撤销
      alert('撤销功能暂未实现');
    },

    restartGame() {
      this.game.restart();
      this.canUndo = false;
    },

    continueGame() {
      // 继续游戏，不设置游戏结束状态
      this.game.gameWon = false;
    },

    getTileClass(value) {
      return {
        'tile-empty': value === 0,
        'tile-small': value >= 2 && value < 8,
        'tile-medium': value >= 8 && value < 64,
        'tile-large': value >= 64 && value < 512,
        'tile-huge': value >= 512 && value < 2048,
        'tile-massive': value >= 2048
      };
    },

    getTileStyle(value) {
      return {
        backgroundColor: this.game.getTileColor(value),
        color: this.game.getTileTextColor(value)
      };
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

.game-container {
  display: flex;
  flex-wrap: nowrap;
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
  min-width: 200px;
}

.instructions {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.instructions h3 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 1.1rem;
}

.instructions p {
  margin: 5px 0;
  color: #666;
  font-size: 0.9rem;
}

.game-board {
  background: #bbada0;
  border-radius: 10px;
  padding: 10px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
  position: relative;
}

.score-display {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
  justify-content: center;
}

.score-item {
  background: rgba(238, 228, 218, 0.9);
  padding: 10px 20px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 100px;
}

.score-item .label {
  font-size: 0.9rem;
  color: #776e65;
  font-weight: bold;
}

.score-item .value {
  font-size: 1.2rem;
  color: #776e65;
  font-weight: bold;
}

.game-grid {
  display: grid;
  grid-template-columns: repeat(8, 60px);
  grid-template-rows: repeat(8, 60px);
  gap: 8px;
  background: #bbada0;
  padding: 8px;
  border-radius: 6px;
}

.grid-row {
  display: contents;
}

.tile {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  font-weight: bold;
  font-size: 1.5rem;
  transition: all 0.15s ease-in-out;
  user-select: none;
}

.tile-empty {
  background: #cdc1b4;
  color: transparent;
}

.tile-small {
  font-size: 1.5rem;
}

.tile-medium {
  font-size: 1.4rem;
}

.tile-large {
  font-size: 1.3rem;
}

.tile-huge {
  font-size: 1.2rem;
}

.tile-massive {
  font-size: 1rem;
}

.game-over-overlay,
.game-won-overlay {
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
  z-index: 10;
}

.game-won-overlay {
  background: rgba(46, 125, 50, 0.9);
}

.game-over-overlay h2,
.game-won-overlay h2 {
  font-size: 2rem;
  margin-bottom: 15px;
}

.game-over-overlay p,
.game-won-overlay p {
  font-size: 1.1rem;
  margin: 5px 0;
}

.restart-button,
.continue-button {
  background: #8f7a66;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: bold;
  margin: 10px;
  transition: all 0.2s;
}

.restart-button:hover {
  background: #9f8a76;
  transform: translateY(-2px);
}

.continue-button {
  background: #2ecc71;
}

.continue-button:hover {
  background: #27ae60;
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

.game-controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.control-btn {
  padding: 10px 15px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: bold;
}

.undo-btn {
  background: #3498db;
  color: white;
}

.undo-btn:hover:not(:disabled) {
  background: #2980b9;
}

.undo-btn:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
  opacity: 0.6;
}

.restart-btn {
  background: #e74c3c;
  color: white;
}

.restart-btn:hover {
  background: #c0392b;
}

.game-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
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

.tips {
  font-size: 0.9rem;
  color: #666;
  line-height: 1.5;
}

.tips p {
  margin: 5px 0;
}

.shortcuts {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 8px;
  align-items: center;
}

.shortcut-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  background: #f8f9fa;
  border-radius: 4px;
}

.key {
  background: #e9ecef;
  padding: 4px 8px;
  border-radius: 3px;
  font-family: monospace;
  font-weight: bold;
  font-size: 0.8rem;
  color: #495057;
}

@media (max-width: 900px) {
  .game-container {
    flex-direction: column;
    align-items: center;
  }

  .right-side {
    width: 100%;
    max-width: 400px;
  }
}

@media (max-width: 600px) {
  .game-grid {
    grid-template-columns: repeat(8, 40px);
    grid-template-rows: repeat(8, 40px);
    gap: 5px;
    padding: 5px;
  }

  .tile {
    font-size: 1.2rem;
  }

  .tile-small {
    font-size: 1.2rem;
  }

  .tile-medium {
    font-size: 1.1rem;
  }

  .tile-large {
    font-size: 1rem;
  }

  .tile-huge {
    font-size: 0.9rem;
  }

  .tile-massive {
    font-size: 0.8rem;
  }
}
</style>