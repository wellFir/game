export class Blackjack {
  constructor() {
    this.playerMoney = 2000;
    this.dealerMoney = 2000;
    this.playerHand = [];
    this.dealerHand = [];
    this.deck = [];
    this.gameOver = false;
    this.gameWon = null; // null: 游戏中, true: 玩家赢, false: 庄家赢, 'tie': 平局
    this.playerBust = false;
    this.dealerBust = false;
    this.currentBet = 100;

    this.init();
  }

  init() {
    this.createDeck();
    this.shuffleDeck();
    this.playerHand = [];
    this.dealerHand = [];
    this.gameOver = false;
    this.gameWon = null;
    this.playerBust = false;
    this.dealerBust = false;

    // 发初始牌
    this.playerHand.push(this.drawCard(), this.drawCard());
    this.dealerHand.push(this.drawCard()); // 庄家只显示一张牌
  }

  createDeck() {
    this.deck = [];
    const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
    const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

    for (let suit of suits) {
      for (let rank of ranks) {
        this.deck.push({
          suit: suit,
          rank: rank,
          value: this.getCardValue(rank)
        });
      }
    }
  }

  getCardValue(rank) {
    if (rank === 'A') return 11;
    if (['J', 'Q', 'K'].includes(rank)) return 10;
    return parseInt(rank);
  }

  shuffleDeck() {
    for (let i = this.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
    }
  }

  drawCard() {
    if (this.deck.length === 0) {
      this.createDeck();
      this.shuffleDeck();
    }
    return this.deck.pop();
  }

  calculateHandValue(hand) {
    let value = 0;
    let aces = 0;

    for (let card of hand) {
      if (card.rank === 'A') {
        aces++;
      }
      value += card.value;
    }

    // 处理A的情况，如果总和超过21且有多张A，将A从11算作1
    while (value > 21 && aces > 0) {
      value -= 10;
      aces--;
    }

    return value;
  }

  hit() {
    if (this.gameOver) return false;

    this.playerHand.push(this.drawCard());
    const playerValue = this.calculateHandValue(this.playerHand);

    if (playerValue > 21) {
      this.playerBust = true;
      this.endGame(false);
    }

    return true;
  }

  stand() {
    if (this.gameOver) return false;

    // 庄家回合
    this.dealerPlay();
    return true;
  }

  dealerPlay() {
    // 给庄家发第二张牌
    if (this.dealerHand.length === 1) {
      this.dealerHand.push(this.drawCard());
    }

    let dealerValue = this.calculateHandValue(this.dealerHand);

    // 庄家必须在17点或以上停牌
    while (dealerValue < 17) {
      this.dealerHand.push(this.drawCard());
      dealerValue = this.calculateHandValue(this.dealerHand);
    }

    if (dealerValue > 21) {
      this.dealerBust = true;
    }

    this.determineWinner();
  }

  determineWinner() {
    const playerValue = this.calculateHandValue(this.playerHand);
    const dealerValue = this.calculateHandValue(this.dealerHand);

    if (this.playerBust && !this.dealerBust) {
      this.endGame(false);
    } else if (!this.playerBust && this.dealerBust) {
      this.endGame(true);
    } else if (playerValue > dealerValue) {
      this.endGame(true);
    } else if (dealerValue > playerValue) {
      this.endGame(false);
    } else {
      this.endGame('tie');
    }
  }

  endGame(result) {
    this.gameOver = true;
    this.gameWon = result;

    if (result === true) {
      this.playerMoney += 100;
      this.dealerMoney -= 100;
    } else if (result === false) {
      this.playerMoney -= 100;
      this.dealerMoney += 100;
    }
    // 平局不改变分数
  }

  canPlayerAffordBet() {
    return this.playerMoney >= 100;
  }

  canDealerAffordBet() {
    return this.dealerMoney >= 100;
  }

  newGame() {
    if (this.canPlayerAffordBet() && this.canDealerAffordBet()) {
      this.init();
      return true;
    }
    return false;
  }

  getGameState() {
    return {
      playerHand: [...this.playerHand],
      dealerHand: [...this.dealerHand],
      playerValue: this.calculateHandValue(this.playerHand),
      dealerValue: this.dealerHand.length > 1 ? this.calculateHandValue(this.dealerHand) : null,
      playerMoney: this.playerMoney,
      dealerMoney: this.dealerMoney,
      gameOver: this.gameOver,
      gameWon: this.gameWon,
      playerBust: this.playerBust,
      dealerBust: this.dealerBust,
      canPlayerAffordBet: this.canPlayerAffordBet(),
      canDealerAffordBet: this.canDealerAffordBet(),
      dealerHiddenCard: this.dealerHand.length > 0 ? this.dealerHand[0] : null
    };
  }

  getSuitSymbol(suit) {
    const symbols = {
      hearts: '♥',
      diamonds: '♦',
      clubs: '♣',
      spades: '♠'
    };
    return symbols[suit] || suit;
  }

  getCardColor(suit) {
    return (suit === 'hearts' || suit === 'diamonds') ? 'red' : 'black';
  }

  // 检查游戏是否完全结束（一方没有足够的钱了）
  isGameOver() {
    return !this.canPlayerAffordBet() || !this.canDealerAffordBet();
  }

  getWinner() {
    if (this.playerMoney > this.dealerMoney) {
      return 'player';
    } else if (this.dealerMoney > this.playerMoney) {
      return 'dealer';
    } else {
      return 'tie';
    }
  }
}