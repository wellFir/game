<template>
  <div class="game-container">
    <div class="header">
      <h1>🎮 游戏中心</h1>
      <p>经典游戏合集 - 俄罗斯方块、贪吃蛇、扫雷、蜘蛛纸牌、弹珠打砖块、2048、21点 & 数独</p>
    </div>

    <div class="game-list">
      <div class="game-card" @click="goToGame('tetris')">
        <div class="game-icon">🧩</div>
        <h2>俄罗斯方块</h2>
        <p>经典益智游戏</p>
        <ul class="game-features">
          <li>5个难度等级</li>
          <li>键盘操作</li>
          <li>实时计分</li>
        </ul>
        <button class="play-button">开始游戏</button>
      </div>

      <div class="game-card" @click="goToGame('snake')">
        <div class="game-icon">🐍</div>
        <h2>贪吃蛇</h2>
        <p>经典街机游戏</p>
        <ul class="game-features">
          <li>5个速度等级</li>
          <li>方向键控制</li>
          <li>吃食物成长</li>
        </ul>
        <button class="play-button">开始游戏</button>
      </div>

      <div class="game-card" @click="goToGame('minesweeper')">
        <div class="game-icon">💣</div>
        <h2>扫雷</h2>
        <p>经典益智游戏</p>
        <ul class="game-features">
          <li>4个难度等级</li>
          <li>自定义设置</li>
          <li>计时挑战</li>
        </ul>
        <button class="play-button">开始游戏</button>
      </div>

      <div class="game-card" @click="goToGame('spider')">
        <div class="game-icon">🕷️</div>
        <h2>蜘蛛纸牌</h2>
        <p>经典纸牌游戏</p>
        <ul class="game-features">
          <li>3个难度等级</li>
          <li>拖拽操作</li>
          <li>策略挑战</li>
        </ul>
        <button class="play-button">开始游戏</button>
      </div>

      <div class="game-card" @click="goToGame('breakout')">
        <div class="game-icon">🎮</div>
        <h2>弹珠打砖块</h2>
        <p>经典街机游戏</p>
        <ul class="game-features">
          <li>3个速度等级</li>
          <li>不规则砖块布局</li>
          <li>物理弹球效果</li>
        </ul>
        <button class="play-button">开始游戏</button>
      </div>

      <div class="game-card" @click="goToGame('2048')">
        <div class="game-icon">🎲</div>
        <h2>2048</h2>
        <p>经典数字益智游戏</p>
        <ul class="game-features">
          <li>8×8游戏区域</li>
          <li>滑块合并机制</li>
          <li>策略挑战</li>
        </ul>
        <button class="play-button">开始游戏</button>
      </div>

      <div class="game-card" @click="goToGame('blackjack')">
        <div class="game-icon">🃏</div>
        <h2>21点</h2>
        <p>经典纸牌对战游戏</p>
        <ul class="game-features">
          <li>智能电脑对手</li>
          <li>金币对战系统</li>
          <li>策略博弈</li>
        </ul>
        <button class="play-button">开始游戏</button>
      </div>

      <div class="game-card" @click="goToGame('sudoku')">
        <div class="game-icon">🔢</div>
        <h2>数独</h2>
        <p>经典数字逻辑游戏</p>
        <ul class="game-features">
          <li>9×9标准数独</li>
          <li>3个难度等级</li>
          <li>智能提示系统</li>
        </ul>
        <button class="play-button">开始游戏</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HomePage',
  methods: {
    goToGame(gameType) {
      this.$router.push(`/${gameType}`);
    }
  }
}
</script>

<style scoped>
.game-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 30px;
  max-width: 1400px;
  margin: 50px auto;
  padding: 0 20px;
}

.game-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 30px;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  cursor: pointer;
  width: 100%;
  max-width: 320px;
  justify-self: center;
}

.game-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.game-icon {
  font-size: 60px;
  margin-bottom: 15px;
}

.game-card h2 {
  color: #333;
  font-size: 1.5rem;
  margin-bottom: 8px;
}

.game-card p {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 15px;
}

.game-features {
  list-style: none;
  padding: 0;
  margin: 15px 0;
  text-align: left;
  color: #555;
}

.game-features li {
  padding: 3px 0;
  position: relative;
  padding-left: 20px;
  font-size: 0.8rem;
}

.game-features li:before {
  content: "✓";
  position: absolute;
  left: 0;
  color: #4CAF50;
  font-weight: bold;
}

.play-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 15px 40px;
  font-size: 1.1rem;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: 20px;
  width: 100%;
}

.play-button:hover {
  transform: scale(1.05);
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
}

@media (max-width: 1200px) {
  .game-list {
    grid-template-columns: repeat(3, 1fr);
    gap: 25px;
  }
}

@media (max-width: 900px) {
  .game-list {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
    padding: 0 15px;
  }

  .game-card {
    padding: 25px;
    max-width: 280px;
  }

  .game-icon {
    font-size: 50px;
  }

  .game-card h2 {
    font-size: 1.3rem;
  }
}

@media (max-width: 600px) {
  .game-list {
    grid-template-columns: 1fr;
    gap: 20px;
    padding: 0 10px;
  }

  .game-card {
    padding: 20px;
    max-width: 100%;
  }

  .game-icon {
    font-size: 45px;
  }

  .game-card h2 {
    font-size: 1.2rem;
  }

  .game-card p {
    font-size: 0.85rem;
  }

  .game-features li {
    font-size: 0.75rem;
  }
}
</style>