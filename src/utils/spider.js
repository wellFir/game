export class SpiderSolitaire {
  constructor() {
    // 难度级别定义
    this.levels = {
      easy: { suits: 1, suitsToUse: ['spades'] },      // 低级：只有黑桃
      medium: { suits: 2, suitsToUse: ['spades', 'hearts'] },  // 中级：黑桃和红桃
      hard: { suits: 4, suitsToUse: ['spades', 'hearts', 'diamonds', 'clubs'] }  // 高级：四种花色
    };

    this.currentLevel = 'easy';
    this.columns = [];
    this.stock = [];
    this.completedSets = 0;
    this.moves = 0;
    this.selectedCards = [];
    this.gameWon = false;

    this.init();
  }

  init() {
    const level = this.levels[this.currentLevel];
    this.suitsToUse = level.suitsToUse;
    this.completedSets = 0;
    this.moves = 0;
    this.selectedCards = [];
    this.gameWon = false;

    // 创建两副牌（蜘蛛纸牌使用两副牌）
    this.createDeck();
    this.dealCards();
  }

  createDeck() {
    this.deck = [];
    const level = this.levels[this.currentLevel];

    // 创建两副牌
    for (let deck = 0; deck < 2; deck++) {
      for (let suit of level.suitsToUse) {
        for (let rank = 1; rank <= 13; rank++) {
          this.deck.push({
            suit: suit,
            rank: rank,
            faceUp: false,
            id: `${deck}-${suit}-${rank}`
          });
        }
      }
    }

    // 如果是低级或中级，重复牌以达到104张
    while (this.deck.length < 104) {
      const cardsToAdd = level.suitsToUse.length * 13;
      for (let suit of level.suitsToUse) {
        for (let rank = 1; rank <= 13; rank++) {
          if (this.deck.length < 104) {
            this.deck.push({
              suit: suit,
              rank: rank,
              faceUp: false,
              id: `extra-${this.deck.length}-${suit}-${rank}`
            });
          }
        }
      }
    }

    // 确保正好104张牌
    this.deck = this.deck.slice(0, 104);

    // 洗牌
    this.shuffleDeck();
  }

  shuffleDeck() {
    for (let i = this.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
    }
  }

  dealCards() {
    // 初始化10列
    this.columns = Array(10).fill().map(() => []);

    // 前4列每列6张牌，后6列每列5张牌
    let cardIndex = 0;
    for (let col = 0; col < 10; col++) {
      const cardsInColumn = col < 4 ? 6 : 5;
      for (let row = 0; row < cardsInColumn; row++) {
        const card = this.deck[cardIndex++];
        // 只有每列最后一张牌面朝上
        card.faceUp = (row === cardsInColumn - 1);
        this.columns[col].push(card);
      }
    }

    // 剩余的牌放入库存
    this.stock = this.deck.slice(cardIndex);
  }

  setLevel(level) {
    if (this.levels[level]) {
      this.currentLevel = level;
      this.init();
    }
  }

  canMoveCard(fromCol, fromIndex, toCol) {
    const fromColumn = this.columns[fromCol];
    const toColumn = this.columns[toCol];

    if (fromIndex >= fromColumn.length || toColumn.length >= 104) {
      return false;
    }

    // 检查要移动的牌是否形成递减序列
    if (!this.isSequenceValid(fromCol, fromIndex)) {
      return false;
    }

    // 获取要移动的第一张牌
    const movingCard = fromColumn[fromIndex];

    // 如果目标列为空，可以移动任何牌
    if (toColumn.length === 0) {
      return true;
    }

    // 获取目标列的最后一张牌
    const targetCard = toColumn[toColumn.length - 1];

    // 只能将牌放在比它大1的牌上
    return targetCard.rank === movingCard.rank + 1;
  }

  isSequenceValid(col, startIndex) {
    const column = this.columns[col];
    if (startIndex >= column.length) return false;

    // 从startIndex开始，检查是否形成同花色的递减序列
    for (let i = startIndex; i < column.length - 1; i++) {
      const currentCard = column[i];
      const nextCard = column[i + 1];

      // 必须是同花色且递减1
      if (currentCard.suit !== nextCard.suit || currentCard.rank !== nextCard.rank + 1) {
        return false;
      }
    }

    return true;
  }

  moveCard(fromCol, fromIndex, toCol) {
    if (!this.canMoveCard(fromCol, fromIndex, toCol)) {
      return false;
    }

    const fromColumn = this.columns[fromCol];
    const toColumn = this.columns[toCol];

    // 移动牌
    const cardsToMove = fromColumn.splice(fromIndex);
    toColumn.push(...cardsToMove);

    // 翻开原列的新最后一张牌
    if (fromColumn.length > 0 && !fromColumn[fromColumn.length - 1].faceUp) {
      fromColumn[fromColumn.length - 1].faceUp = true;
    }

    this.moves++;

    // 检查是否完成了K到A的序列
    this.checkForCompleteSet(toCol);

    return true;
  }

  checkForCompleteSet(col) {
    const column = this.columns[col];
    if (column.length < 13) return;

    // 检查最后13张牌是否形成K到A的完整序列
    const startIndex = column.length - 13;
    let isValidSet = true;

    // 必须是13张牌都面朝上
    for (let i = startIndex; i < column.length; i++) {
      if (!column[i].faceUp) {
        isValidSet = false;
        break;
      }
    }

    if (!isValidSet) return;

    // 检查是否是同花色的K到A序列
    const suit = column[startIndex].suit;
    for (let i = 0; i < 13; i++) {
      const card = column[startIndex + i];
      if (card.suit !== suit || card.rank !== 13 - i) {
        isValidSet = false;
        break;
      }
    }

    // 如果是完整序列，移除这些牌
    if (isValidSet) {
      column.splice(startIndex, 13);
      this.completedSets++;

      // 翻开新最后一张牌
      if (column.length > 0 && !column[column.length - 1].faceUp) {
        column[column.length - 1].faceUp = true;
      }

      // 检查是否获胜
      if (this.completedSets === 8) {
        this.gameWon = true;
      }
    }
  }

  dealFromStock() {
    // 检查是否所有列都有牌
    for (let col of this.columns) {
      if (col.length === 0) {
        return false; // 有空列时不能发牌
      }
    }

    // 检查库存中是否还有牌
    if (this.stock.length === 0) {
      return false;
    }

    // 每列发一张牌
    for (let i = 0; i < 10 && this.stock.length > 0; i++) {
      const card = this.stock.pop();
      card.faceUp = true;
      this.columns[i].push(card);
    }

    this.moves++;
    return true;
  }

  getCardSymbol(suit, rank) {
    const suitSymbols = {
      spades: '♠',
      hearts: '♥',
      diamonds: '♦',
      clubs: '♣'
    };

    const rankSymbols = {
      1: 'A',
      11: 'J',
      12: 'Q',
      13: 'K'
    };

    const suitSymbol = suitSymbols[suit] || suit;
    const rankSymbol = rankSymbols[rank] || rank.toString();

    return `${rankSymbol}${suitSymbol}`;
  }

  getCardColor(suit) {
    return (suit === 'hearts' || suit === 'diamonds') ? 'red' : 'black';
  }

  selectCards(col, index) {
    // 如果点击的牌不能形成有效序列，取消选择
    if (!this.isSequenceValid(col, index)) {
      this.selectedCards = [];
      return;
    }

    // 检查是否已经选中了同样的牌
    if (this.selectedCards.length === 1 &&
        this.selectedCards[0].col === col &&
        this.selectedCards[0].index === index) {
      this.selectedCards = [];
      return;
    }

    this.selectedCards = [{ col, index }];
  }

  getGameState() {
    return {
      columns: this.columns,
      stock: this.stock,
      completedSets: this.completedSets,
      moves: this.moves,
      selectedCards: this.selectedCards,
      gameWon: this.gameWon,
      currentLevel: this.currentLevel,
      suitsToUse: this.suitsToUse
    };
  }

  getLevelName() {
    const names = {
      easy: '低级',
      medium: '中级',
      hard: '高级'
    };
    return names[this.currentLevel] || '未知';
  }

  undo() {
    // 简化版本：暂不支持撤销功能
    return false;
  }

  hint() {
    // 查找可能的移动
    for (let fromCol = 0; fromCol < 10; fromCol++) {
      const fromColumn = this.columns[fromCol];
      if (fromColumn.length === 0) continue;

      // 找到可以移动的序列
      for (let fromIndex = 0; fromIndex < fromColumn.length; fromIndex++) {
        if (!fromColumn[fromIndex].faceUp) continue;

        if (this.isSequenceValid(fromCol, fromIndex)) {
          // 查找可以移动到的目标列
          for (let toCol = 0; toCol < 10; toCol++) {
            if (fromCol === toCol) continue;

            if (this.canMoveCard(fromCol, fromIndex, toCol)) {
              return { fromCol, fromIndex, toCol };
            }
          }
        }
      }
    }

    // 检查是否可以从库存发牌
    if (this.stock.length > 0) {
      let canDeal = true;
      for (let col of this.columns) {
        if (col.length === 0) {
          canDeal = false;
          break;
        }
      }
      if (canDeal) {
        return { deal: true };
      }
    }

    return null;
  }
}