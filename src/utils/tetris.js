export class TetrisGame {
  constructor() {
    this.rows = 20;
    this.cols = 10;
    this.board = Array(this.rows).fill().map(() => Array(this.cols).fill(0));
    this.score = 0;
    this.gameOver = false;
    this.isPaused = false;
    this.currentPiece = null;
    this.currentX = 0;
    this.currentY = 0;
    this.nextPiece = null;
    this.level = 1;
    this.dropCounter = 0;
    this.dropInterval = 1000; // 默认1秒
    this.lastTime = 0;

    // 俄罗斯方块形状定义
    this.pieces = [
      // I
      [[1, 1, 1, 1]],
      // O
      [[1, 1],
       [1, 1]],
      // T
      [[0, 1, 0],
       [1, 1, 1]],
      // S
      [[0, 1, 1],
       [1, 1, 0]],
      // Z
      [[1, 1, 0],
       [0, 1, 1]],
      // J
      [[1, 0, 0],
       [1, 1, 1]],
      // L
      [[0, 0, 1],
       [1, 1, 1]]
    ];

    this.colors = [
      '#000000', // 空
      '#FF0D72', // 粉红
      '#0DC2FF', // 青
      '#0DFF72', // 绿
      '#F538FF', // 紫
      '#FF8E0D', // 橙
      '#FFE138', // 黄
      '#3877FF'  // 蓝
    ];
  }

  init() {
    this.board = Array(this.rows).fill().map(() => Array(this.cols).fill(0));
    this.score = 0;
    this.gameOver = false;
    this.isPaused = false;
    this.nextPiece = null;
    this.spawnPiece();
  }

  setLevel(level) {
    this.level = Math.max(1, Math.min(5, level));
    // 等级越高，下落速度越快
    this.dropInterval = 1200 - (this.level - 1) * 250;
  }

  spawnPiece() {
    // 如果有下一个方块，则使用它作为当前方块
    if (this.nextPiece) {
      this.currentPiece = this.nextPiece;
    } else {
      // 游戏开始时生成第一个方块
      const pieceIndex = Math.floor(Math.random() * this.pieces.length);
      this.currentPiece = this.pieces[pieceIndex].map(row => [...row]);
    }

    // 生成下一个方块
    const nextPieceIndex = Math.floor(Math.random() * this.pieces.length);
    this.nextPiece = this.pieces[nextPieceIndex].map(row => [...row]);

    this.currentX = Math.floor((this.cols - this.currentPiece[0].length) / 2);
    this.currentY = 0;

    if (this.collision()) {
      this.gameOver = true;
    }
  }

  collision() {
    if (!this.currentPiece) return false;

    for (let y = 0; y < this.currentPiece.length; y++) {
      for (let x = 0; x < this.currentPiece[y].length; x++) {
        if (this.currentPiece[y][x]) {
          const newX = this.currentX + x;
          const newY = this.currentY + y;

          if (newX < 0 || newX >= this.cols || newY >= this.rows) {
            return true;
          }

          if (newY >= 0 && this.board[newY][newX]) {
            return true;
          }
        }
      }
    }
    return false;
  }

  merge() {
    if (!this.currentPiece) return;

    for (let y = 0; y < this.currentPiece.length; y++) {
      for (let x = 0; x < this.currentPiece[y].length; x++) {
        if (this.currentPiece[y][x]) {
          const boardY = this.currentY + y;
          const boardX = this.currentX + x;
          if (boardY >= 0) {
            this.board[boardY][boardX] = 1;
          }
        }
      }
    }
  }

  rotate() {
    if (!this.currentPiece) return;

    const rotated = this.currentPiece[0].map((_, index) =>
      this.currentPiece.map(row => row[index]).reverse()
    );

    const previousPiece = this.currentPiece;
    this.currentPiece = rotated;

    if (this.collision()) {
      this.currentPiece = previousPiece;
    }
  }

  moveLeft() {
    this.currentX--;
    if (this.collision()) {
      this.currentX++;
    }
  }

  moveRight() {
    this.currentX++;
    if (this.collision()) {
      this.currentX--;
    }
  }

  moveDown() {
    this.currentY++;
    if (this.collision()) {
      this.currentY--;
      this.merge();
      this.clearLines();
      this.spawnPiece();
    }
  }

  hardDrop() {
    while (!this.collision()) {
      this.currentY++;
    }
    this.currentY--;
    this.merge();
    this.clearLines();
    this.spawnPiece();
  }

  clearLines() {
    let linesCleared = 0;

    for (let y = this.rows - 1; y >= 0; y--) {
      if (this.board[y].every(cell => cell !== 0)) {
        this.board.splice(y, 1);
        this.board.unshift(Array(this.cols).fill(0));
        linesCleared++;
        y++; // 重新检查当前行
      }
    }

    if (linesCleared > 0) {
      this.score += linesCleared * 100 * this.level;
    }
  }

  update(time = 0) {
    if (this.gameOver || this.isPaused) return;

    const deltaTime = time - this.lastTime;
    this.lastTime = time;

    this.dropCounter += deltaTime;
    if (this.dropCounter > this.dropInterval) {
      this.moveDown();
      this.dropCounter = 0;
    }
  }

  getBoardState() {
    const state = this.board.map(row => [...row]);

    if (this.currentPiece) {
      for (let y = 0; y < this.currentPiece.length; y++) {
        for (let x = 0; x < this.currentPiece[y].length; x++) {
          if (this.currentPiece[y][x]) {
            const boardY = this.currentY + y;
            const boardX = this.currentX + x;
            if (boardY >= 0 && boardY < this.rows && boardX >= 0 && boardX < this.cols) {
              state[boardY][boardX] = 2;
            }
          }
        }
      }
    }

    return state;
  }
}