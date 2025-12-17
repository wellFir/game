<template>
  <div class="game-page">
    <div class="header">
      <button class="back-button" @click="goHome">
        ← 返回主页
      </button>
      <h1>🕷️ 蜘蛛纸牌</h1>
    </div>

    <div class="game-info">
      <div class="info-item">
        <span class="info-label">难度:</span>
        <span class="info-value">{{ game.getLevelName() }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">移动:</span>
        <span class="info-value">{{ moves }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">完成:</span>
        <span class="info-value">{{ completedSets }}/8</span>
      </div>
      <div class="info-item">
        <span class="info-label">库存:</span>
        <span class="info-value">{{ stockLength }}</span>
      </div>
    </div>

    <div class="game-board">
      <!-- 库存区域 -->
      <div class="stock-area" @click="dealFromStock">
        <div class="stock-pile" :class="{ 'empty': stockLength === 0 }">
          <div v-if="stockLength > 0" class="stock-count">{{ stockLength }}</div>
          <div v-else class="stock-empty">空</div>
        </div>
        <div class="stock-label">点击发牌</div>
      </div>

      <!-- 游戏列 -->
      <div class="tableau">
        <div
          v-for="(column, colIndex) in columns"
          :key="colIndex"
          class="column"
          @click="handleColumnClick(colIndex, $event)"
          @dragover.prevent
          @drop="handleDrop(colIndex, $event)"
        >
          <!-- 空列占位符 -->
          <div v-if="column.length === 0" class="empty-slot"></div>

          <!-- 牌堆 -->
          <div
            v-for="(card, cardIndex) in column"
            :key="card.id"
            class="card"
            :class="getCardClass(card, colIndex, cardIndex)"
            :style="getCardStyle(colIndex, cardIndex)"
            @click.stop="handleCardClick(colIndex, cardIndex, $event)"
            draggable="true"
            @dragstart="handleDragStart(colIndex, cardIndex, $event)"
          >
            <div v-if="card.faceUp" class="card-content">
              <div class="card-top">
                <span class="card-rank">{{ getRankDisplay(card.rank) }}</span>
                <span class="card-suit" :class="`suit-${card.suit}`">{{ getSuitSymbol(card.suit) }}</span>
              </div>
            </div>
            <div v-else class="card-back">
              🕷️
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 控制面板 -->
    <div class="controls">
      <div class="control-group">
        <h3>难度选择</h3>
        <div class="level-selector">
          <button
            :class="['level-btn', { active: game.currentLevel === 'easy' }]"
            @click="setLevel('easy')"
          >
            低级 (黑桃)
          </button>
          <button
            :class="['level-btn', { active: game.currentLevel === 'medium' }]"
            @click="setLevel('medium')"
          >
            中级 (黑桃红桃)
          </button>
          <button
            :class="['level-btn', { active: game.currentLevel === 'hard' }]"
            @click="setLevel('hard')"
          >
            高级 (四花色)
          </button>
        </div>
      </div>

      <div class="control-group">
        <h3>游戏控制</h3>
        <div class="game-controls">
          <button class="control-btn reset-btn" @click="resetGame">
            重新开始
          </button>
          <button class="control-btn hint-btn" @click="showHint">
            提示
          </button>
        </div>
      </div>

      <div class="control-group">
        <h3>操作说明</h3>
        <div class="instructions">
          <p>• 拖动或点击牌进行移动</p>
          <p>• 只能移动递减同花色序列</p>
          <p>• 完成K到A序列自动消除</p>
          <p>• 消除8套牌获胜</p>
          <p>• 点击库存发牌</p>
        </div>
      </div>

      <div v-if="gameWon" class="control-group">
        <h3>🎉 恭喜获胜！</h3>
        <div class="win-stats">
          <p>总移动数: {{ moves }}</p>
          <p>完成套数: 8/8</p>
        </div>
      </div>
    </div>

    <!-- 提示信息 -->
    <div v-if="hintMessage" class="hint-message">
      {{ hintMessage }}
    </div>
  </div>
</template>

<script>
import { SpiderSolitaire } from '../utils/spider.js'

export default {
  name: 'SpiderSolitairePage',
  data() {
    return {
      game: new SpiderSolitaire(),
      selectedCards: [],
      hintMessage: '',
      hintTimeout: null
    }
  },
  computed: {
    columns() {
      return this.game.getGameState().columns;
    },
    stockLength() {
      return this.game.getGameState().stock.length;
    },
    moves() {
      return this.game.getGameState().moves;
    },
    completedSets() {
      return this.game.getGameState().completedSets;
    },
    gameWon() {
      return this.game.getGameState().gameWon;
    }
  },
  methods: {
    goHome() {
      this.$router.push('/');
    },

    setLevel(level) {
      this.game.setLevel(level);
      this.selectedCards = [];
    },

    resetGame() {
      this.game.init();
      this.selectedCards = [];
      this.clearHint();
    },

    dealFromStock() {
      const success = this.game.dealFromStock();
      if (!success && this.stockLength === 0) {
        this.showHintMessage('库存已空！');
      } else if (!success) {
        this.showHintMessage('需要所有列都有牌才能发牌！');
      }
    },

    handleCardClick(col, index) {
      const state = this.game.getGameState();
      const column = state.columns[col];

      if (!column[index].faceUp) return;

      // 选择牌
      if (this.selectedCards.length === 0) {
        if (this.game.isSequenceValid(col, index)) {
          this.selectedCards = [{ col, index }];
          this.clearHint();
        } else {
          this.showHintMessage('只能选择同花色的递减序列！');
        }
      } else {
        // 尝试移动到当前列
        this.tryMove(this.selectedCards[0].col, this.selectedCards[0].index, col);
      }
    },

    handleColumnClick(col) {
      if (this.selectedCards.length > 0) {
        const fromCol = this.selectedCards[0].col;
        const fromIndex = this.selectedCards[0].index;
        this.tryMove(fromCol, fromIndex, col);
      }
    },

    tryMove(fromCol, fromIndex, toCol) {
      const success = this.game.moveCard(fromCol, fromIndex, toCol);
      if (!success) {
        this.showHintMessage('无效移动！');
      }
      this.selectedCards = [];
    },

    handleDragStart(col, index, event) {
      const state = this.game.getGameState();
      const column = state.columns[col];

      if (!column[index].faceUp || !this.game.isSequenceValid(col, index)) {
        event.preventDefault();
        return;
      }

      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('fromCol', col.toString());
      event.dataTransfer.setData('fromIndex', index.toString());
    },

    handleDrop(toCol, event) {
      event.preventDefault();
      const fromCol = parseInt(event.dataTransfer.getData('fromCol'));
      const fromIndex = parseInt(event.dataTransfer.getData('fromIndex'));

      this.tryMove(fromCol, fromIndex, toCol);
    },

    getCardClass(card, colIndex, cardIndex) {
      const classes = ['card'];

      if (!card.faceUp) {
        classes.push('face-down');
      } else {
        classes.push('face-up');
        classes.push(`suit-${card.suit}`);
        classes.push(`color-${this.game.getCardColor(card.suit)}`);
      }

      // 检查是否被选中
      if (this.selectedCards.length === 1 &&
          this.selectedCards[0].col === colIndex &&
          this.selectedCards[0].index <= cardIndex) {
        classes.push('selected');
      }

      return classes;
    },

    getCardSymbol(card) {
      return this.game.getCardSymbol(card.suit, card.rank);
    },

    getRankDisplay(rank) {
      const ranks = {
        1: 'A', 11: 'J', 12: 'Q', 13: 'K'
      };
      return ranks[rank] || rank.toString();
    },

    getSuitSymbol(suit) {
      const symbols = {
        spades: '♠',
        hearts: '♥',
        diamonds: '♦',
        clubs: '♣'
      };
      return symbols[suit] || suit;
    },

    getCardStyle(colIndex, cardIndex) {
      const state = this.game.getGameState();
      const column = state.columns[colIndex];
      const cardHeight = 70;
      const visiblePart = 30; // 每张牌露出30px
      const overlapAmount = cardHeight - visiblePart; // 重叠40px

      // 计算顶部位置，确保每张牌都有可见部分
      let topPosition = cardIndex * visiblePart;

      // 如果牌太多，稍微调整重叠量但仍然保持可见
      if (column.length > 5) {
        // 对于长列，使用更小的重叠
        const adjustedOverlap = Math.min(overlapAmount, 25);
        topPosition = cardIndex * (cardHeight - adjustedOverlap);
      }

      // 确保最后一张牌完全可见
      const isLastCard = cardIndex === column.length - 1;
      const scale = isLastCard ? 1 : 0.92;

      return {
        top: `${topPosition}px`,
        zIndex: cardIndex,
        transform: `scale(${scale})`,
        transformOrigin: 'top center'
      };
    },

    showHint() {
      const hint = this.game.hint();
      if (!hint) {
        this.showHintMessage('没有可用的移动，试试发牌！');
        return;
      }

      if (hint.deal) {
        this.showHintMessage('可以发牌！');
      } else {
        const fromCard = this.columns[hint.fromCol][hint.fromIndex];
        this.showHintMessage(`可以移动 ${this.getCardSymbol(fromCard)} 到第 ${hint.toCol + 1} 列！`);
      }
    },

    showHintMessage(message) {
      this.clearHint();
      this.hintMessage = message;
      this.hintTimeout = setTimeout(() => {
        this.hintMessage = '';
      }, 3000);
    },

    clearHint() {
      if (this.hintTimeout) {
        clearTimeout(this.hintTimeout);
        this.hintTimeout = null;
      }
      this.hintMessage = '';
    }
  },

  beforeUnmount() {
    this.clearHint();
  }
}
</script>

<style scoped>
.game-page {
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.header {
  text-align: center;
  color: white;
  margin-bottom: 20px;
  position: relative;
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

.game-info {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-bottom: 20px;
  background: rgba(255, 255, 255, 0.9);
  padding: 15px;
  border-radius: 10px;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.info-item {
  text-align: center;
}

.info-label {
  display: block;
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 5px;
}

.info-value {
  font-size: 1.2rem;
  font-weight: bold;
  color: #333;
}

.game-board {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
}

.stock-area {
  margin-bottom: 20px;
  text-align: center;
}

.stock-pile {
  width: 80px;
  height: 112px;
  border: 2px solid #333;
  border-radius: 8px;
  background: #2ecc71;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  margin: 0 auto;
}

.stock-pile:hover:not(.empty) {
  background: #27ae60;
  transform: translateY(-2px);
}

.stock-count {
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
}

.stock-empty {
  color: #999;
  font-size: 0.9rem;
}

.stock-label {
  margin-top: 5px;
  font-size: 0.8rem;
  color: white;
}

.tableau {
  display: flex;
  gap: 15px;
  justify-content: center;
  min-height: 600px;
  background: rgba(255, 255, 255, 0.1);
  padding: 20px;
  border-radius: 10px;
  margin: 0 auto;
  max-width: 1200px;
  overflow-x: auto;
}

.column {
  position: relative;
  width: 80px;
  min-height: 250px;
}

.empty-slot {
  width: 80px;
  height: 70px;
  border: 2px dashed rgba(255, 255, 255, 0.3);
  border-radius: 6px;
}

.card {
  position: absolute;
  width: 80px;
  height: 70px;
  border: 1px solid #333;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
  user-select: none;
  box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.card:hover {
  transform: translateY(-10px) scale(1.1);
  box-shadow: 0 8px 20px rgba(0,0,0,0.4);
  z-index: 200;
}

.card.selected {
  box-shadow: 0 0 15px #3498db;
  transform: translateY(-5px) scale(1.05);
  z-index: 150;
}

.card.face-down {
  background: linear-gradient(45deg, #3498db, #2ecc71);
  border: 2px solid #2c3e50;
}

.card-back {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 2rem;
  color: white;
}

.card-content {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 4px;
  gap: 4px;
  width: 100%;
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  width: 100%;
}

.card-rank {
  font-weight: bold;
  font-size: 0.9rem;
  line-height: 1;
  flex-shrink: 0;
}

.card-suit {
  font-size: 0.8rem;
  line-height: 1;
  flex-shrink: 0;
}

.suit-spades, .suit-clubs {
  color: #2c3e50;
}

.suit-hearts, .suit-diamonds {
  color: #e74c3c;
}

.card.color-red .card-content {
  color: #e74c3c;
}

.card.color-black .card-content {
  color: #2c3e50;
}

.controls {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
  max-width: 1000px;
  margin: 0 auto;
}

.control-group {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 10px;
  padding: 20px;
  min-width: 200px;
}

.control-group h3 {
  margin: 0 0 15px 0;
  color: #333;
  border-bottom: 2px solid #667eea;
  padding-bottom: 5px;
}

.level-selector {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.level-btn {
  padding: 8px 15px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.2s;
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

.reset-btn {
  background: #e74c3c;
  color: white;
}

.reset-btn:hover {
  background: #c0392b;
}

.hint-btn {
  background: #f39c12;
  color: white;
}

.hint-btn:hover {
  background: #e67e22;
}

.instructions {
  font-size: 0.9rem;
  color: #666;
  line-height: 1.5;
}

.instructions p {
  margin: 5px 0;
}

.win-stats {
  text-align: center;
  color: #27ae60;
  font-weight: bold;
}

.hint-message {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 15px 30px;
  border-radius: 10px;
  font-size: 1.1rem;
  z-index: 1000;
  animation: fadeIn 0.3s;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }
  to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
}

@media (max-width: 1200px) {
  .tableau {
    overflow-x: auto;
    padding: 10px;
  }

  .column {
    flex-shrink: 0;
  }
}

@media (max-width: 768px) {
  .game-info {
    flex-wrap: wrap;
    gap: 15px;
  }

  .controls {
    flex-direction: column;
    align-items: center;
  }

  .control-group {
    width: 100%;
    max-width: 300px;
  }
}
</style>