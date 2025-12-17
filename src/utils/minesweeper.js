export class MineSweeper {
  constructor() {
    // 难度级别定义：{行数, 列数, 地雷数}
    this.levels = {
      beginner: { rows: 9, cols: 9, mines: 10 },
      intermediate: { rows: 16, cols: 16, mines: 40 },
      expert: { rows: 16, cols: 30, mines: 99 },
      custom: { rows: 16, cols: 16, mines: 40 }
    };

    this.currentLevel = 'beginner';
    this.board = [];
    this.revealed = [];
    this.flagged = [];
    this.gameOver = false;
    this.gameWon = false;
    this.firstClick = true;
    this.timer = 0;
    this.timerInterval = null;
    this.flagCount = 0;

    this.init();
  }

  init() {
    const level = this.levels[this.currentLevel];
    this.rows = level.rows;
    this.cols = level.cols;
    this.mines = level.mines;

    // 初始化游戏板
    this.board = Array(this.rows).fill().map(() => Array(this.cols).fill(0));
    this.revealed = Array(this.rows).fill().map(() => Array(this.cols).fill(false));
    this.flagged = Array(this.rows).fill().map(() => Array(this.cols).fill(false));

    this.gameOver = false;
    this.gameWon = false;
    this.firstClick = true;
    this.flagCount = 0;
    this.stopTimer();
    this.timer = 0;
  }

  setLevel(level, customRows = null, customCols = null, customMines = null) {
    if (this.levels[level]) {
      this.currentLevel = level;
      if (level === 'custom' && customRows && customCols && customMines) {
        this.levels.custom = {
          rows: Math.min(30, Math.max(5, customRows)),
          cols: Math.min(30, Math.max(5, customCols)),
          mines: Math.min(customRows * customCols - 1, Math.max(1, customMines))
        };
      }
      this.init();
    }
  }

  placeMines(excludeRow, excludeCol) {
    let minesPlaced = 0;

    while (minesPlaced < this.mines) {
      const row = Math.floor(Math.random() * this.rows);
      const col = Math.floor(Math.random() * this.cols);

      // 避免在第一次点击的位置及其周围放置地雷
      const isExcluded = Math.abs(row - excludeRow) <= 1 && Math.abs(col - excludeCol) <= 1;

      if (!isExcluded && this.board[row][col] !== -1) {
        this.board[row][col] = -1;
        minesPlaced++;

        // 更新周围格子的数字
        for (let i = -1; i <= 1; i++) {
          for (let j = -1; j <= 1; j++) {
            const newRow = row + i;
            const newCol = col + j;

            if (newRow >= 0 && newRow < this.rows &&
                newCol >= 0 && newCol < this.cols &&
                this.board[newRow][newCol] !== -1) {
              this.board[newRow][newCol]++;
            }
          }
        }
      }
    }
  }

  reveal(row, col) {
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) return;
    if (this.revealed[row][col] || this.flagged[row][col]) return;
    if (this.gameOver || this.gameWon) return;

    // 第一次点击
    if (this.firstClick) {
      this.firstClick = false;
      this.placeMines(row, col);
      this.startTimer();
    }

    this.revealed[row][col] = true;

    // 如果点到地雷
    if (this.board[row][col] === -1) {
      this.gameOver = true;
      this.stopTimer();
      this.revealAllMines();
      return;
    }

    // 如果是空格，递归展开
    if (this.board[row][col] === 0) {
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          this.reveal(row + i, col + j);
        }
      }
    }

    this.checkWin();
  }

  toggleFlag(row, col) {
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) return;
    if (this.revealed[row][col]) return;
    if (this.gameOver || this.gameWon) return;

    if (this.flagged[row][col]) {
      this.flagged[row][col] = false;
      this.flagCount--;
    } else {
      this.flagged[row][col] = true;
      this.flagCount++;
    }

    this.checkWin();
  }

  revealAllMines() {
    for (let i = 0; i < this.rows; i++) {
      for (let j = 0; j < this.cols; j++) {
        if (this.board[i][j] === -1) {
          this.revealed[i][j] = true;
        }
      }
    }
  }

  checkWin() {
    let revealedCount = 0;
    let correctFlags = 0;

    for (let i = 0; i < this.rows; i++) {
      for (let j = 0; j < this.cols; j++) {
        if (this.revealed[i][j] && this.board[i][j] !== -1) {
          revealedCount++;
        }
        if (this.flagged[i][j] && this.board[i][j] === -1) {
          correctFlags++;
        }
      }
    }

    // 胜利条件：所有非地雷格子都被揭开
    if (revealedCount === this.rows * this.cols - this.mines) {
      this.gameWon = true;
      this.stopTimer();
      // 自动标记所有地雷
      for (let i = 0; i < this.rows; i++) {
        for (let j = 0; j < this.cols; j++) {
          if (this.board[i][j] === -1 && !this.flagged[i][j]) {
            this.flagged[i][j] = true;
            this.flagCount++;
          }
        }
      }
    }
  }

  startTimer() {
    this.timerInterval = setInterval(() => {
      this.timer++;
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  getBoardState() {
    return {
      board: this.board,
      revealed: this.revealed,
      flagged: this.flagged,
      rows: this.rows,
      cols: this.cols,
      mines: this.mines,
      flagCount: this.flagCount,
      gameOver: this.gameOver,
      gameWon: this.gameWon,
      timer: this.timer,
      firstClick: this.firstClick
    };
  }

  getLevelName() {
    const names = {
      beginner: '初级',
      intermediate: '中级',
      expert: '高级',
      custom: '自定义'
    };
    return names[this.currentLevel] || '未知';
  }

  getRemainingMines() {
    return this.mines - this.flagCount;
  }
}