export class Sudoku {
  constructor() {
    this.grid = Array(9).fill().map(() => Array(9).fill(0));
    this.solution = Array(9).fill().map(() => Array(9).fill(0));
    this.selectedCell = null;
    this.gameTime = 0;
    this.isPaused = false;
    this.difficulty = 'medium';
    this.mistakes = 0;
    this.maxMistakes = 3;
    this.gameComplete = false;

    this.init();
  }

  init() {
    this.generatePuzzle();
    this.startTimer();
  }

  generatePuzzle() {
    // 首先生成一个完整的数独解
    this.generateCompleteSudoku();

    // 复制解作为答案
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        this.solution[i][j] = this.grid[i][j];
      }
    }

    // 根据难度移除一些数字
    this.removeNumbers();
  }

  generateCompleteSudoku() {
    // 清空网格
    this.grid = Array(9).fill().map(() => Array(9).fill(0));

    // 使用更简单的回溯算法生成完整的数独
    this.solveSudoku(this.grid);
  }

  shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  solveSudoku(grid) {
    const emptyCell = this.findEmptyCell(grid);
    if (!emptyCell) return true;

    const [row, col] = emptyCell;
    const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    this.shuffle(nums);

    for (const num of nums) {
      if (this.isValidMove(grid, row, col, num)) {
        grid[row][col] = num;

        if (this.solveSudoku(grid)) {
          return true;
        }

        grid[row][col] = 0;
      }
    }

    return false;
  }

  findEmptyCell(grid) {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] === 0) {
          return [row, col];
        }
      }
    }
    return null;
  }

  isValidMove(grid, row, col, num) {
    // 检查行
    for (let x = 0; x < 9; x++) {
      if (grid[row][x] === num) return false;
    }

    // 检查列
    for (let x = 0; x < 9; x++) {
      if (grid[x][col] === num) return false;
    }

    // 检查3x3方格
    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (grid[startRow + i][startCol + j] === num) return false;
      }
    }

    return true;
  }

  removeNumbers() {
    const cellsToRemove = this.getCellsToRemove();
    const cells = [];

    // 收集所有格子坐标
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        cells.push([i, j]);
      }
    }

    // 随机移除指定数量的格子
    this.shuffle(cells);
    for (let i = 0; i < cellsToRemove; i++) {
      const [row, col] = cells[i];
      this.grid[row][col] = 0;
    }
  }

  getCellsToRemove() {
    switch (this.difficulty) {
      case 'easy': return 30;
      case 'medium': return 40;
      case 'hard': return 50;
      default: return 40;
    }
  }

  selectCell(row, col) {
    if (this.gameComplete || this.isPaused) return;

    // 检查是否为原始数字（不可修改）
    if (this.solution[row][col] === this.grid[row][col] && this.grid[row][col] !== 0) {
      return;
    }

    this.selectedCell = { row, col };
  }

  placeNumber(num) {
    if (!this.selectedCell || this.gameComplete || this.isPaused) return;

    const { row, col } = this.selectedCell;

    // 检查是否为原始数字
    if (this.solution[row][col] === this.grid[row][col] && this.grid[row][col] !== 0) {
      return;
    }

    // 如果放置了正确的数字
    if (num === this.solution[row][col]) {
      this.grid[row][col] = num;
      this.selectedCell = null;

      // 检查是否完成
      if (this.isComplete()) {
        this.gameComplete = true;
      }
    } else if (num !== 0) {
      // 错误的数字
      this.mistakes++;
      if (this.mistakes >= this.maxMistakes) {
        this.gameComplete = true;
      }
    } else {
      // 清除格子
      this.grid[row][col] = 0;
    }
  }

  isComplete() {
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (this.grid[i][j] !== this.solution[i][j]) {
          return false;
        }
      }
    }
    return true;
  }

  getHint() {
    if (this.gameComplete || this.isPaused) return;

    const emptyCells = [];
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (this.grid[i][j] === 0) {
          emptyCells.push([i, j]);
        }
      }
    }

    if (emptyCells.length > 0) {
      const [row, col] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      this.grid[row][col] = this.solution[row][col];
      this.selectedCell = { row, col };

      // 检查是否完成
      if (this.isComplete()) {
        this.gameComplete = true;
      }
    }
  }

  checkCell(row, col) {
    if (this.grid[row][col] === 0) return null;
    return this.grid[row][col] === this.solution[row][col];
  }

  getNotes(row, col) {
    // 返回当前格子可能的数字（用于显示提示）
    if (this.grid[row][col] !== 0) return [];

    const possible = [];
    for (let num = 1; num <= 9; num++) {
      if (this.isValidMove(this.grid, row, col, num)) {
        possible.push(num);
      }
    }
    return possible;
  }

  setDifficulty(level) {
    this.difficulty = level;
    this.restart();
  }

  restart() {
    this.grid = Array(9).fill().map(() => Array(9).fill(0));
    this.solution = Array(9).fill().map(() => Array(9).fill(0));
    this.selectedCell = null;
    this.gameTime = 0;
    this.mistakes = 0;
    this.gameComplete = false;
    this.isPaused = false;
    this.generatePuzzle();
  }

  togglePause() {
    this.isPaused = !this.isPaused;
  }

  startTimer() {
    setInterval(() => {
      if (!this.isPaused && !this.gameComplete) {
        this.gameTime++;
      }
    }, 1000);
  }

  getGameTime() {
    const minutes = Math.floor(this.gameTime / 60);
    const seconds = this.gameTime % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  getGameState() {
    return {
      grid: this.grid.map(row => [...row]),
      selectedCell: this.selectedCell,
      gameTime: this.getGameTime(),
      difficulty: this.difficulty,
      mistakes: this.mistakes,
      maxMistakes: this.maxMistakes,
      gameComplete: this.gameComplete,
      isPaused: this.isPaused
    };
  }

  isOriginalNumber(row, col) {
    return this.solution[row][col] === this.grid[row][col] && this.grid[row][col] !== 0;
  }
}