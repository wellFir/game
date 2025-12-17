<template>
  <div class="game-page">
    <div class="header">
      <button class="back-button" @click="goHome">
        ← 返回主页
      </button>
      <h1>🃏 21点游戏</h1>
    </div>

    <div class="game-container">
      <div class="main-game">
        <!-- 金钱显示 -->
        <div class="money-display">
          <div class="money-item">
            <span class="money-label">💰 玩家金币:</span>
            <span class="money-value" :class="{ 'positive': playerMoney >= 2000, 'negative': playerMoney < 2000 }">
              {{ playerMoney }}
            </span>
          </div>
          <div class="money-item">
            <span class="money-label">🎩 庄家金币:</span>
            <span class="money-value" :class="{ 'positive': dealerMoney >= 2000, 'negative': dealerMoney < 2000 }">
              {{ dealerMoney }}
            </span>
          </div>
        </div>

        <!-- 庄家区域 -->
        <div class="dealer-area">
          <h3>🎩 庄家
            <span v-if="dealerValue" class="hand-value">
              ({{ dealerValue }}点{{ dealerBust ? ' - 爆牌!' : '' }})
            </span>
          </h3>
          <div class="cards-container">
            <div
              v-for="(card, index) in dealerHand"
              :key="index"
              class="card"
              :class="{ 'hidden': index === 1 && !gameOver }"
            >
              <div v-if="!(index === 1 && !gameOver)" class="card-content">
                <span class="card-rank">{{ card.rank }}</span>
                <span class="card-suit" :class="getCardColor(card.suit)">
                  {{ getSuitSymbol(card.suit) }}
                </span>
              </div>
              <div v-else class="card-back">
                🎴
              </div>
            </div>
          </div>
        </div>

        <!-- 游戏结果 -->
        <div v-if="gameOver" class="game-result">
          <div class="result-message" :class="getResultClass()">
            <h2>{{ getResultMessage() }}</h2>
            <p>{{ getResultDetail() }}</p>
          </div>
        </div>

        <!-- 玩家区域 -->
        <div class="player-area">
          <h3>👤 玩家
            <span class="hand-value">
              ({{ playerValue }}点{{ playerBust ? ' - 爆牌!' : '' }})
            </span>
          </h3>
          <div class="cards-container">
            <div
              v-for="(card, index) in playerHand"
              :key="index"
              class="card"
            >
              <div class="card-content">
                <span class="card-rank">{{ card.rank }}</span>
                <span class="card-suit" :class="getCardColor(card.suit)">
                  {{ getSuitSymbol(card.suit) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 控制按钮 -->
        <div class="controls">
          <div v-if="!gameOver" class="game-controls">
            <button
              class="control-btn hit-btn"
              @click="hit"
              :disabled="playerBust"
            >
              要牌 (Hit)
            </button>
            <button
              class="control-btn stand-btn"
              @click="stand"
            >
              停牌 (Stand)
            </button>
          </div>

          <div v-else class="new-game-controls">
            <button
              v-if="canPlayerAffordBet && canDealerAffordBet"
              class="control-btn new-game-btn"
              @click="newGame"
            >
              新游戏 (下一局)
            </button>
            <button
              class="control-btn restart-btn"
              @click="restartGame"
            >
              重新开始
            </button>
          </div>
        </div>
      </div>

      <!-- 右侧信息面板 -->
      <div class="right-side">
        <div class="controls">
          <div class="control-group">
            <h3>📋 游戏规则</h3>
            <div class="rules">
              <p>• 目标是获得接近21点的牌面，但不能超过21点</p>
              <p>• J、Q、K算作10点，A可以算作1点或11点</p>
              <p>• 玩家先行动，可以选择要牌或停牌</p>
              <p>• 庄家必须在17点或以上停牌</p>
              <p>• 爆牌（超过21点）直接输掉游戏</p>
              <p>• 赢一局+100分，输一局-100分</p>
            </div>
          </div>

          <div class="control-group">
            <h3>🎯 策略提示</h3>
            <div class="tips">
              <p v-if="playerValue < 12">💡 你的点数很低，建议要牌</p>
              <p v-else-if="playerValue >= 12 && playerValue <= 16">💡 小心！可能爆牌</p>
              <p v-else-if="playerValue >= 17 && playerValue <= 20">💡 很好的点数，考虑停牌</p>
              <p v-else-if="playerValue === 21">💡 完美！21点黑杰克！</p>
              <p v-if="dealerValue && !gameOver">
                💡 庄家明牌: {{ dealerValue }}点
              </p>
            </div>
          </div>

          <div class="control-group">
            <h3>🏆 当前状态</h3>
            <div class="game-info">
              <div class="info-item">
                <span class="info-label">游戏状态:</span>
                <span class="info-value">{{ getGameStatus() }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">赌注:</span>
                <span class="info-value">100金币/局</span>
              </div>
              <div class="info-item">
                <span class="info-label">总牌数:</span>
                <span class="info-value">{{ playerHand.length + dealerHand.length }}</span>
              </div>
            </div>
          </div>

          <div class="control-group">
            <h3>⌨️ 快捷键</h3>
            <div class="shortcuts">
              <div class="shortcut-item">
                <span class="key">H</span>
                <span>要牌</span>
              </div>
              <div class="shortcut-item">
                <span class="key">S</span>
                <span>停牌</span>
              </div>
              <div class="shortcut-item">
                <span class="key">N</span>
                <span>新游戏</span>
              </div>
            </div>
          </div>

          <div v-if="isGameOver" class="control-group final-result">
            <h3>🎉 游戏结束</h3>
            <div class="final-message">
              <p>{{ getFinalWinner() }}</p>
              <p>最终金币: 玩家{{ playerMoney }} vs 庄家{{ dealerMoney }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { Blackjack } from '../utils/blackjack.js'

export default {
  name: 'BlackjackPage',
  data() {
    return {
      game: new Blackjack()
    }
  },
  computed: {
    gameState() {
      return this.game.getGameState();
    },
    playerHand() {
      return this.gameState.playerHand;
    },
    dealerHand() {
      return this.gameState.dealerHand;
    },
    playerValue() {
      return this.gameState.playerValue;
    },
    dealerValue() {
      return this.gameState.dealerValue;
    },
    playerMoney() {
      return this.gameState.playerMoney;
    },
    dealerMoney() {
      return this.gameState.dealerMoney;
    },
    gameOver() {
      return this.gameState.gameOver;
    },
    gameWon() {
      return this.gameState.gameWon;
    },
    playerBust() {
      return this.gameState.playerBust;
    },
    dealerBust() {
      return this.gameState.dealerBust;
    },
    canPlayerAffordBet() {
      return this.gameState.canPlayerAffordBet;
    },
    canDealerAffordBet() {
      return this.gameState.canDealerAffordBet;
    },
    isGameOver() {
      return this.game.isGameOver();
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
      if (e.key.toLowerCase() === 'h' && !this.gameOver && !this.playerBust) {
        this.hit();
      } else if (e.key.toLowerCase() === 's' && !this.gameOver) {
        this.stand();
      } else if (e.key.toLowerCase() === 'n' && this.gameOver) {
        if (this.canPlayerAffordBet && this.canDealerAffordBet) {
          this.newGame();
        }
      }
    },

    hit() {
      this.game.hit();
    },

    stand() {
      this.game.stand();
    },

    newGame() {
      this.game.newGame();
    },

    restartGame() {
      this.game = new Blackjack();
    },

    getSuitSymbol(suit) {
      return this.game.getSuitSymbol(suit);
    },

    getCardColor(suit) {
      return this.game.getCardColor(suit);
    },

    getResultMessage() {
      if (this.gameWon === 'tie') return '🤝 平局！';
      if (this.gameWon) return '🎉 你赢了！';
      return '😔 你输了！';
    },

    getResultDetail() {
      if (this.playerBust) return '玩家爆牌！';
      if (this.dealerBust) return '庄家爆牌！';
      if (this.playerValue > this.dealerValue) return `${this.playerValue}点 vs ${this.dealerValue}点`;
      if (this.dealerValue > this.playerValue) return `${this.playerValue}点 vs ${this.dealerValue}点`;
      return '双方都是' + this.playerValue + '点';
    },

    getResultClass() {
      if (this.gameWon === 'tie') return 'result-tie';
      if (this.gameWon) return 'result-win';
      return 'result-lose';
    },

    getGameStatus() {
      if (this.gameOver) {
        if (this.gameWon === 'tie') return '平局';
        if (this.gameWon) return '玩家胜利';
        return '庄家胜利';
      }
      if (this.playerBust) return '玩家爆牌';
      if (this.playerValue === 21) return '黑杰克！';
      return '游戏中';
    },

    getFinalWinner() {
      const winner = this.game.getWinner();
      if (winner === 'player') return '🏆 恭喜！你赢得了最终胜利！';
      if (winner === 'dealer') return '💔 很遗憾，庄家赢得了最终胜利！';
      return '🤝 游戏平局！';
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
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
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
  max-width: 1400px;
}

.main-game {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.money-display {
  display: flex;
  justify-content: center;
  gap: 50px;
  background: rgba(255, 255, 255, 0.95);
  padding: 20px;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.money-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.2rem;
  font-weight: bold;
}

.money-label {
  color: #333;
}

.money-value {
  color: #2c3e50;
  min-width: 100px;
  text-align: right;
}

.money-value.positive {
  color: #27ae60;
}

.money-value.negative {
  color: #e74c3c;
}

.dealer-area, .player-area {
  background: rgba(255, 255, 255, 0.95);
  padding: 20px;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.dealer-area h3, .player-area h3 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 1.3rem;
}

.hand-value {
  font-size: 0.9rem;
  color: #666;
  font-weight: normal;
}

.cards-container {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.card {
  width: 70px;
  height: 100px;
  border: 2px solid #333;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  transition: all 0.2s;
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
}

.card.hidden {
  background: linear-gradient(45deg, #3498db, #2ecc71);
  border-color: #2c3e50;
}

.card-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  font-weight: bold;
}

.card-rank {
  font-size: 1.2rem;
}

.card-suit {
  font-size: 1.5rem;
}

.card-suit.red {
  color: #e74c3c;
}

.card-suit.black {
  color: #2c3e50;
}

.card-back {
  font-size: 2rem;
  color: white;
}

.game-result {
  text-align: center;
  background: rgba(255, 255, 255, 0.95);
  padding: 20px;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.result-message h2 {
  margin: 0 0 10px 0;
  font-size: 2rem;
}

.result-message p {
  margin: 0;
  font-size: 1.1rem;
  color: #666;
}

.result-win h2 {
  color: #27ae60;
}

.result-lose h2 {
  color: #e74c3c;
}

.result-tie h2 {
  color: #f39c12;
}

.controls {
  display: flex;
  justify-content: center;
  background: rgba(255, 255, 255, 0.95);
  padding: 20px;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.game-controls, .new-game-controls {
  display: flex;
  gap: 20px;
}

.control-btn {
  padding: 15px 30px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: bold;
  transition: all 0.2s;
  min-width: 120px;
}

.control-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}

.control-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.hit-btn {
  background: #27ae60;
  color: white;
}

.hit-btn:hover:not(:disabled) {
  background: #2ecc71;
}

.stand-btn {
  background: #e74c3c;
  color: white;
}

.stand-btn:hover {
  background: #c0392b;
}

.new-game-btn {
  background: #3498db;
  color: white;
}

.new-game-btn:hover {
  background: #2980b9;
}

.restart-btn {
  background: #95a5a6;
  color: white;
}

.restart-btn:hover {
  background: #7f8c8d;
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
  border-bottom: 2px solid #3498db;
  padding-bottom: 5px;
}

.rules, .tips {
  font-size: 0.9rem;
  line-height: 1.6;
  color: #555;
}

.rules p, .tips p {
  margin: 8px 0;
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
  border-radius: 5px;
}

.key {
  background: #e9ecef;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-weight: bold;
  font-size: 0.9rem;
  color: #495057;
  min-width: 30px;
  text-align: center;
}

.final-result {
  background: linear-gradient(135deg, #f39c12, #e67e22);
  color: white;
}

.final-result h3 {
  color: white;
  border-bottom-color: rgba(255,255,255,0.3);
}

.final-message {
  text-align: center;
}

.final-message p {
  margin: 8px 0;
  font-weight: bold;
}

@media (max-width: 1200px) {
  .game-container {
    flex-direction: column;
    align-items: center;
  }

  .right-side {
    width: 100%;
    max-width: 500px;
  }
}

@media (max-width: 768px) {
  .money-display {
    flex-direction: column;
    gap: 15px;
  }

  .card {
    width: 60px;
    height: 85px;
  }

  .card-rank {
    font-size: 1rem;
  }

  .card-suit {
    font-size: 1.2rem;
  }

  .game-controls, .new-game-controls {
    flex-direction: column;
    align-items: center;
  }

  .control-btn {
    width: 100%;
    max-width: 200px;
  }
}
</style>