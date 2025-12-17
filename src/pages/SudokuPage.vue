<template>
  <div class="game-page">
    <div class="header">
      <button class="back-button" @click="goHome">
        ← 返回主页
      </button>
      <h1>🔢 数独</h1>
    </div>

    <div class="game-container">
      <div class="left-side">
        <div class="game-board">
          <div class="sudoku-grid">
            <div
              v-for="(row, rowIndex) in gameState.grid"
              :key="rowIndex"
              class="sudoku-row"
            >
              <div
                v-for="(cell, colIndex) in row"
                :key="colIndex"
                class="sudoku-cell"
                :class="{
                  'selected': isSelected(rowIndex, colIndex),
                  'original': isOriginalNumber(rowIndex, colIndex),
                  'error': isError(rowIndex, colIndex),
                  'correct': isCorrect(rowIndex, colIndex),
                  'highlight': shouldHighlight(rowIndex, colIndex)
                }"
                @click="selectCell(rowIndex, colIndex)"
              >
                <span v-if="cell !== 0" class="cell-number">{{ cell }}</span>
                <div v-else class="notes-container">
                  <div class="notes">
                    <span
                      v-for="note in getNotes(rowIndex, colIndex)"
                      :key="note"
                      class="note"
                    >
                      {{ note }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="number-pad">
          <div class="number-row">
            <button
              v-for="num in [1, 2, 3, 4, 5]"
              :key="num"
              class="number-btn"
              @click="placeNumber(num)"
            >
              {{ num }}
            </button>
          </div>
          <div class="number-row">
            <button
              v-for="num in [6, 7, 8, 9]"
              :key="num"
              class="number-btn"
              @click="placeNumber(num)"
            >
              {{ num }}
            </button>
            <button class="number-btn erase-btn" @click="placeNumber(0)">
              ⌫
            </button>
          </div>
        </div>
      </div>

      <div class="right-side">
        <div class="controls">
          <div class="control-group">
            <h3>📊 游戏信息</h3>
            <div class="info-display">
              <span class="info-label">时间:</span>
              <span class="info-value">{{ gameState.gameTime }}</span>
            </div>
            <div class="info-display">
              <span class="info-label">难度:</span>
              <span class="info-value">{{ getDifficultyName() }}</span>
            </div>
            <div class="info-display">
              <span class="info-label">错误:</span>
              <span class="info-value" :class="{ 'error': gameState.mistakes > 0 }">
                {{ gameState.mistakes }}/{{ gameState.maxMistakes }}
              </span>
            </div>
          </div>

          <div class="control-group">
            <h3>🎮 难度选择</h3>
            <div class="level-selector">
              <button
                :class="['level-btn', { active: gameState.difficulty === 'easy' }]"
                @click="setDifficulty('easy')"
              >
                简单
              </button>
              <button
                :class="['level-btn', { active: gameState.difficulty === 'medium' }]"
                @click="setDifficulty('medium')"
              >
                中等
              </button>
              <button
                :class="['level-btn', { active: gameState.difficulty === 'hard' }]"
                @click="setDifficulty('hard')"
              >
                困难
              </button>
            </div>
          </div>

          <div class="control-group">
            <h3>🎯 游戏控制</h3>
            <div class="game-controls">
              <button
                v-if="!gameState.gameComplete"
                class="control-btn hint-btn"
                @click="getHint"
              >
                💡 提示
              </button>
              <button
                v-if="!gameState.gameComplete"
                class="control-btn pause-btn"
                @click="togglePause"
              >
                {{ gameState.isPaused ? '继续' : '暂停' }}
              </button>
              <button class="control-btn restart-btn" @click="restart">
                🔄 重新开始
              </button>
            </div>
          </div>

          <div class="control-group">
            <h3>📖 游戏规则</h3>
            <div class="rules">
              <p>• 在9×9的格子中填入1-9的数字</p>
              <p>• 每行、每列、每个3×3方格内数字不重复</p>
              <p>• 灰色数字为原始数字，不可修改</p>
              <p>• 错误3次游戏结束</p>
              <p>• 点击格子选中，再点击数字填入</p>
            </div>
          </div>

          <div class="control-group">
            <h3>⌨️ 快捷键</h3>
            <div class="shortcuts">
              <div class="shortcut-item">
                <span class="key">1-9</span>
                <span>填入数字</span>
              </div>
              <div class="shortcut-item">
                <span class="key">Delete</span>
                <span>清除格子</span>
              </div>
              <div class="shortcut-item">
                <span class="key">H</span>
                <span>获取提示</span>
              </div>
              <div class="shortcut-item">
                <span class="key">P</span>
                <span>暂停/继续</span>
              </div>
            </div>
          </div>

          <div v-if="gameState.gameComplete" class="control-group result">
            <h3>🎉 游戏结束</h3>
            <div class="result-message" :class="getResultClass()">
              <p>{{ getResultMessage() }}</p>
              <p class="result-time">用时: {{ gameState.gameTime }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { Sudoku } from '../utils/sudoku.js'

export default {
  name: 'SudokuPage',
  data() {
    return {
      game: new Sudoku(),
      hints: []
    }
  },
  computed: {
    gameState() {
      return this.game.getGameState();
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
      if (this.gameState.gameComplete || this.gameState.isPaused) return;

      const key = e.key;

      if (key >= '1' && key <= '9') {
        this.placeNumber(parseInt(key));
      } else if (key === 'Delete' || key === 'Backspace' || key === '0') {
        this.placeNumber(0);
      } else if (key.toLowerCase() === 'h') {
        this.getHint();
      } else if (key.toLowerCase() === 'p') {
        this.togglePause();
      }
    },

    selectCell(row, col) {
      this.game.selectCell(row, col);
    },

    isSelected(row, col) {
      return this.gameState.selectedCell &&
             this.gameState.selectedCell.row === row &&
             this.gameState.selectedCell.col === col;
    },

    isOriginalNumber(row, col) {
      return this.game.isOriginalNumber(row, col);
    },

    isError(row, col) {
      if (this.gameState.grid[row][col] === 0) return false;
      return !this.game.checkCell(row, col) && !this.isOriginalNumber(row, col);
    },

    isCorrect(row, col) {
      if (this.gameState.grid[row][col] === 0) return false;
      return this.game.checkCell(row, col) && !this.isOriginalNumber(row, col);
    },

    shouldHighlight(row, col) {
      if (!this.gameState.selectedCell) return false;
      const { row: selectedRow, col: selectedCol } = this.gameState.selectedCell;

      // 高亮同一行、同一列或同一3x3方格
      return row === selectedRow ||
             col === selectedCol ||
             (Math.floor(row / 3) === Math.floor(selectedRow / 3) &&
              Math.floor(col / 3) === Math.floor(selectedCol / 3));
    },

    placeNumber(num) {
      this.game.placeNumber(num);
    },

    getNotes(row, col) {
      return this.game.getNotes(row, col);
    },

    getHint() {
      this.game.getHint();
    },

    togglePause() {
      this.game.togglePause();
    },

    setDifficulty(level) {
      this.game.setDifficulty(level);
    },

    restart() {
      this.game.restart();
    },

    getDifficultyName() {
      const difficultyMap = {
        'easy': '简单',
        'medium': '中等',
        'hard': '困难'
      };
      return difficultyMap[this.gameState.difficulty] || '中等';
    },

    getResultMessage() {
      if (this.gameState.mistakes >= this.gameState.maxMistakes) {
        return '😔 错误次数过多，游戏失败！';
      }
      return '🎉 恭喜完成！';
    },

    getResultClass() {
      if (this.gameState.mistakes >= this.gameState.maxMistakes) {
        return 'result-lose';
      }
      return 'result-win';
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
  gap: 30px;
  align-items: flex-start;
  width: 100%;
  max-width: 1200px;
}

.left-side {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.sudoku-grid {
  display: grid;
  grid-template-columns: repeat(9, 50px);
  grid-template-rows: repeat(9, 50px);
  gap: 1px;
  background: #333;
  padding: 2px;
  border-radius: 8px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.3);
}

.sudoku-row {
  display: contents;
}

.sudoku-cell {
  background: white;
  border: 1px solid #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  font-weight: bold;
  font-size: 1.2rem;
  transition: all 0.2s;
}

.sudoku-cell:nth-child(3n):not(:nth-child(9n)) {
  border-right: 2px solid #333;
}

.sudoku-cell:nth-child(n+19):nth-child(-n+27),
.sudoku-cell:nth-child(n+46):nth-child(-n+54) {
  border-bottom: 2px solid #333;
}

.sudoku-cell:hover {
  background: #f0f0f0;
  transform: scale(1.05);
}

.sudoku-cell.selected {
  background: #e3f2fd;
  border-color: #2196f3;
  box-shadow: 0 0 0 2px #2196f3 inset;
}

.sudoku-cell.original {
  background: #f5f5f5;
  color: #333;
  cursor: default;
}

.sudoku-cell.original:hover {
  transform: none;
}

.sudoku-cell.error {
  background: #ffebee;
  color: #d32f2f;
}

.sudoku-cell.correct {
  background: #e8f5e8;
  color: #2e7d32;
}

.sudoku-cell.highlight {
  background: #fff3e0;
}

.cell-number {
  font-size: 1.4rem;
  font-weight: bold;
}

.notes-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notes {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: 1px;
  font-size: 0.7rem;
  color: #666;
  width: 80%;
  height: 80%;
}

.note {
  display: flex;
  align-items: center;
  justify-content: center;
}

.number-pad {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.number-row {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.number-btn {
  width: 60px;
  height: 60px;
  border: none;
  border-radius: 8px;
  font-size: 1.3rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
  background: #4caf50;
  color: white;
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}

.number-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0,0,0,0.3);
  background: #45a049;
}

.erase-btn {
  background: #f44336;
  font-size: 1.5rem;
}

.erase-btn:hover {
  background: #da190b;
}

.right-side {
  width: 320px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.control-group {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.control-group h3 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 1.1rem;
  border-bottom: 2px solid #4caf50;
  padding-bottom: 5px;
}

.info-display {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 6px;
  margin-bottom: 8px;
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

.info-value.error {
  color: #d32f2f;
}

.level-selector {
  display: flex;
  gap: 10px;
}

.level-btn {
  flex: 1;
  padding: 8px 12px;
  border: 2px solid #ddd;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: bold;
}

.level-btn.active {
  background: #4caf50;
  color: white;
  border-color: #4caf50;
}

.level-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

.game-controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.control-btn {
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: bold;
  transition: all 0.2s;
  color: white;
}

.control-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}

.hint-btn {
  background: #ff9800;
}

.hint-btn:hover {
  background: #f57c00;
}

.pause-btn {
  background: #2196f3;
}

.pause-btn:hover {
  background: #1976d2;
}

.restart-btn {
  background: #9c27b0;
}

.restart-btn:hover {
  background: #7b1fa2;
}

.rules {
  font-size: 0.9rem;
  line-height: 1.6;
  color: #555;
}

.rules p {
  margin: 6px 0;
}

.shortcuts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.shortcut-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px;
  background: #f8f9fa;
  border-radius: 4px;
}

.key {
  background: #e9ecef;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-weight: bold;
  font-size: 0.9rem;
  color: #495057;
  min-width: 50px;
  text-align: center;
}

.result {
  background: linear-gradient(135deg, #f39c12, #e67e22);
  color: white;
}

.result h3 {
  color: white;
  border-bottom-color: rgba(255,255,255,0.3);
}

.result-message {
  text-align: center;
}

.result-message p {
  margin: 8px 0;
  font-weight: bold;
}

.result-win {
  color: #27ae60;
}

.result-lose {
  color: #e74c3c;
}

.result-time {
  font-size: 0.9rem;
  opacity: 0.9;
}

@media (max-width: 1024px) {
  .game-container {
    flex-direction: column;
    align-items: center;
  }

  .right-side {
    width: 100%;
    max-width: 500px;
  }

  .sudoku-grid {
    grid-template-columns: repeat(9, 40px);
    grid-template-rows: repeat(9, 40px);
  }

  .number-btn {
    width: 50px;
    height: 50px;
    font-size: 1.1rem;
  }
}

@media (max-width: 640px) {
  .sudoku-grid {
    grid-template-columns: repeat(9, 35px);
    grid-template-rows: repeat(9, 35px);
  }

  .cell-number {
    font-size: 1.1rem;
  }

  .notes {
    font-size: 0.6rem;
  }

  .number-btn {
    width: 45px;
    height: 45px;
    font-size: 1rem;
  }

  .control-group {
    padding: 15px;
  }
}
</style>