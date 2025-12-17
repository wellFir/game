<template>
  <div class="game-page">
    <div class="header">
      <button class="back-button" @click="goHome">
        ← 返回主页
      </button>
      <h1>💣 扫雷</h1>
    </div>

    <div class="game-board">
      <div class="game-area">
        <div class="left-side">
          <div class="instructions">
            <h3>操作说明</h3>
            <p>左键 揭开格子</p>
            <p>右键 标记/取消标记</p>
            <p>标记所有地雷并揭开安全格子获胜</p>
          </div>
          <div class="board-wrapper">
            <div class="game-info">
              <div class="info-display">
                <span class="mine-icon">💣</span>
                <span class="mine-count">{{ remainingMines }}</span>
              </div>
              <div class="info-display">
                <span class="timer-icon">⏱️</span>
                <span class="timer">{{ timerDisplay }}</span>
              </div>
              <div class="info-display">
                <span class="level">{{ game.getLevelName() }}</span>
              </div>
            </div>
            <div
              class="game-grid"
              :style="{
                gridTemplateColumns: `repeat(${game.cols}, ${cellSize}px)`,
                gridTemplateRows: `repeat(${game.rows}, ${cellSize}px)`
              }"
            >
              <div
                v-for="(cell, index) in allCells"
                :key="index"
                class="cell"
                :class="getCellClass(cell.row, cell.col)"
                @click="revealCell(cell.row, cell.col)"
                @contextmenu.prevent="toggleFlag(cell.row, cell.col)"
              >
                {{ getCellContent(cell.row, cell.col) }}
              </div>
            </div>
          </div>
        </div>

        <div class="right-side">
          <div class="controls">
            <div class="control-group">
              <h3>难度选择</h3>
              <div class="level-selector">
                <button
                  :class="['level-btn', { active: game.currentLevel === 'beginner' }]"
                  @click="setLevel('beginner')"
                >
                  初级 (9×9)
                </button>
                <button
                  :class="['level-btn', { active: game.currentLevel === 'intermediate' }]"
                  @click="setLevel('intermediate')"
                >
                  中级 (16×16)
                </button>
                <button
                  :class="['level-btn', { active: game.currentLevel === 'expert' }]"
                  @click="setLevel('expert')"
                >
                  高级 (16×30)
                </button>
                <button
                  :class="['level-btn', { active: game.currentLevel === 'custom' }]"
                  @click="setLevel('custom')"
                >
                  自定义
                </button>
              </div>
            </div>

            <div v-if="game.currentLevel === 'custom'" class="control-group">
              <h3>自定义设置</h3>
              <div class="custom-settings">
                <div class="custom-input">
                  <label>行数 (5-30):</label>
                  <input
                    type="number"
                    v-model.number="customRows"
                    min="5"
                    max="30"
                    @change="updateCustomLevel"
                  />
                </div>
                <div class="custom-input">
                  <label>列数 (5-30):</label>
                  <input
                    type="number"
                    v-model.number="customCols"
                    min="5"
                    max="30"
                    @change="updateCustomLevel"
                  />
                </div>
                <div class="custom-input">
                  <label>地雷数:</label>
                  <input
                    type="number"
                    v-model.number="customMines"
                    min="1"
                    :max="customRows * customCols - 1"
                    @change="updateCustomLevel"
                  />
                </div>
              </div>
            </div>

            <div class="control-group">
              <h3>游戏控制</h3>
              <div class="game-controls">
                <button class="control-btn reset-btn" @click="resetGame">
                  重新开始
                </button>
              </div>
            </div>

            <div v-if="game.gameOver || game.gameWon" class="control-group">
              <h3>游戏结果</h3>
              <div class="game-status">
                <div v-if="game.gameOver" class="status lost">
                  💥 游戏失败
                </div>
                <div v-if="game.gameWon" class="status won">
                  🎉 游戏胜利！
                </div>
                <div class="final-time">
                  用时: {{ timerDisplay }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { MineSweeper } from '../utils/minesweeper.js'

export default {
  name: 'MineSweeperPage',
  data() {
    return {
      game: new MineSweeper(),
      cellSize: 30,
      customRows: 16,
      customCols: 16,
      customMines: 40
    }
  },
  computed: {
    allCells() {
      const cells = [];
      for (let row = 0; row < this.game.rows; row++) {
        for (let col = 0; col < this.game.cols; col++) {
          cells.push({ row, col });
        }
      }
      return cells;
    },
    remainingMines() {
      return this.game.getRemainingMines();
    },
    timerDisplay() {
      const minutes = Math.floor(this.game.timer / 60);
      const seconds = this.game.timer % 60;
      return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
  },
  methods: {
    goHome() {
      this.$router.push('/');
    },

    setLevel(level) {
      this.game.setLevel(level);
      if (level === 'custom') {
        this.updateCustomLevel();
      }
    },

    updateCustomLevel() {
      this.game.setLevel('custom', this.customRows, this.customCols, this.customMines);
    },

    resetGame() {
      this.game.init();
    },

    revealCell(row, col) {
      this.game.reveal(row, col);
    },

    toggleFlag(row, col) {
      this.game.toggleFlag(row, col);
    },

    getCellClass(row, col) {
      const state = this.game.getBoardState();
      const classes = [];

      if (state.revealed[row][col]) {
        classes.push('revealed');
        if (state.board[row][col] === -1) {
          classes.push('mine');
        } else if (state.board[row][col] > 0) {
          classes.push(`number-${state.board[row][col]}`);
        }
      } else {
        classes.push('unrevealed');
        if (state.flagged[row][col]) {
          classes.push('flagged');
        }
      }

      return classes;
    },

    getCellContent(row, col) {
      const state = this.game.getBoardState();

      if (!state.revealed[row][col]) {
        if (state.flagged[row][col]) {
          return '🚩';
        }
        return '';
      }

      if (state.board[row][col] === -1) {
        return '💣';
      }

      if (state.board[row][col] > 0) {
        return state.board[row][col];
      }

      return '';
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
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.game-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  gap: 15px;
}

.info-display {
  background: #f0f0f0;
  padding: 8px 15px;
  border-radius: 8px;
  border: 2px solid #667eea;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 1.1rem;
}

.mine-icon, .timer-icon {
  font-size: 1.2rem;
}

.game-grid {
  display: grid;
  gap: 1px;
  background: #ccc;
  border: 2px solid #333;
  border-radius: 5px;
  padding: 1px;
}

.cell {
  background: #ddd;
  border: 1px solid #999;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
  cursor: pointer;
  user-select: none;
  transition: all 0.1s;
}

.cell:hover:not(.revealed):not(.flagged) {
  background: #bbb;
}

.cell.revealed {
  background: #f0f0f0;
  cursor: default;
}

.cell.mine {
  background: #ff4444;
}

.cell.flagged {
  background: #ffeb3b;
}

.cell.number-1 { color: #0000ff; }
.cell.number-2 { color: #008000; }
.cell.number-3 { color: #ff0000; }
.cell.number-4 { color: #000080; }
.cell.number-5 { color: #800000; }
.cell.number-6 { color: #008080; }
.cell.number-7 { color: #000000; }
.cell.number-8 { color: #808080; }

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

.custom-settings {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.custom-input {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.custom-input label {
  font-size: 0.9rem;
  color: #666;
}

.custom-input input {
  padding: 5px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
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

.reset-btn {
  background: #4CAF50;
  color: white;
}

.reset-btn:hover:not(:disabled) {
  background: #45a049;
  transform: translateX(2px);
}

.game-status {
  text-align: center;
}

.status {
  font-size: 1.2rem;
  font-weight: bold;
  margin-bottom: 10px;
}

.status.lost {
  color: #f44336;
}

.status.won {
  color: #4CAF50;
}

.final-time {
  font-size: 1rem;
  color: #666;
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