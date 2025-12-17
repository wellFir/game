export class Game2048 {
  constructor() {
    this.gridSize = 8; // 8×8网格
    this.init();
  }

  init() {
    // 初始化游戏网格
    this.grid = Array(this.gridSize).fill().map(() => Array(this.gridSize).fill(0));
    this.score = 0;
    this.gameOver = false;
    this.gameWon = false;
    this.moveCount = 0;

    // 添加两个初始方块
    this.addRandomTile();
    this.addRandomTile();
  }

  addRandomTile() {
    const emptyCells = [];

    // 找到所有空格子
    for (let i = 0; i < this.gridSize; i++) {
      for (let j = 0; j < this.gridSize; j++) {
        if (this.grid[i][j] === 0) {
          emptyCells.push({ row: i, col: j });
        }
      }
    }

    if (emptyCells.length > 0) {
      // 随机选择一个空格子
      const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      // 90%概率生成2，10%概率生成4
      this.grid[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;
      return true;
    }

    return false;
  }

  move(direction) {
    if (this.gameOver || this.gameWon) return false;

    let moved = false;
    const newGrid = this.grid.map(row => [...row]);

    switch (direction) {
      case 'left':
        moved = this.moveLeft(newGrid);
        break;
      case 'right':
        moved = this.moveRight(newGrid);
        break;
      case 'up':
        moved = this.moveUp(newGrid);
        break;
      case 'down':
        moved = this.moveDown(newGrid);
        break;
    }

    if (moved) {
      this.grid = newGrid;
      this.moveCount++;
      this.addRandomTile();
      this.checkGameOver();
      this.checkGameWon();
      return true;
    }

    return false;
  }

  moveLeft(grid) {
    let moved = false;

    for (let row = 0; row < this.gridSize; row++) {
      const originalRow = [...grid[row]];
      const newRow = grid[row].filter(val => val !== 0);

      // 合并相同数字
      for (let i = 0; i < newRow.length - 1; i++) {
        if (newRow[i] === newRow[i + 1]) {
          newRow[i] *= 2;
          this.score += newRow[i];
          newRow.splice(i + 1, 1);
        }
      }

      // 补充0
      while (newRow.length < this.gridSize) {
        newRow.push(0);
      }

      grid[row] = newRow;

      // 检查是否移动了
      for (let i = 0; i < this.gridSize; i++) {
        if (originalRow[i] !== newRow[i]) {
          moved = true;
          break;
        }
      }
    }

    return moved;
  }

  moveRight(grid) {
    let moved = false;

    for (let row = 0; row < this.gridSize; row++) {
      const originalRow = [...grid[row]];
      const newRow = grid[row].filter(val => val !== 0);

      // 合并相同数字（从右向左）
      for (let i = newRow.length - 1; i > 0; i--) {
        if (newRow[i] === newRow[i - 1]) {
          newRow[i] *= 2;
          this.score += newRow[i];
          newRow.splice(i - 1, 1);
          i--; // 重新检查
        }
      }

      // 补充0在前面
      while (newRow.length < this.gridSize) {
        newRow.unshift(0);
      }

      grid[row] = newRow;

      // 检查是否移动了
      for (let i = 0; i < this.gridSize; i++) {
        if (originalRow[i] !== newRow[i]) {
          moved = true;
          break;
        }
      }
    }

    return moved;
  }

  moveUp(grid) {
    let moved = false;

    for (let col = 0; col < this.gridSize; col++) {
      const originalCol = [];
      const newCol = [];

      // 提取列
      for (let row = 0; row < this.gridSize; row++) {
        originalCol.push(grid[row][col]);
      }

      // 过滤非零
      for (let row = 0; row < this.gridSize; row++) {
        if (originalCol[row] !== 0) {
          newCol.push(originalCol[row]);
        }
      }

      // 合并相同数字
      for (let i = 0; i < newCol.length - 1; i++) {
        if (newCol[i] === newCol[i + 1]) {
          newCol[i] *= 2;
          this.score += newCol[i];
          newCol.splice(i + 1, 1);
        }
      }

      // 补充0
      while (newCol.length < this.gridSize) {
        newCol.push(0);
      }

      // 写回网格
      for (let row = 0; row < this.gridSize; row++) {
        if (originalCol[row] !== newCol[row]) {
          moved = true;
        }
        grid[row][col] = newCol[row];
      }
    }

    return moved;
  }

  moveDown(grid) {
    let moved = false;

    for (let col = 0; col < this.gridSize; col++) {
      const originalCol = [];
      const newCol = [];

      // 提取列
      for (let row = 0; row < this.gridSize; row++) {
        originalCol.push(grid[row][col]);
      }

      // 过滤非零
      for (let row = 0; row < this.gridSize; row++) {
        if (originalCol[row] !== 0) {
          newCol.push(originalCol[row]);
        }
      }

      // 合并相同数字（从下向上）
      for (let i = newCol.length - 1; i > 0; i--) {
        if (newCol[i] === newCol[i - 1]) {
          newCol[i] *= 2;
          this.score += newCol[i];
          newCol.splice(i - 1, 1);
          i--; // 重新检查
        }
      }

      // 补充0在前面
      while (newCol.length < this.gridSize) {
        newCol.unshift(0);
      }

      // 写回网格
      for (let row = 0; row < this.gridSize; row++) {
        if (originalCol[row] !== newCol[row]) {
          moved = true;
        }
        grid[row][col] = newCol[row];
      }
    }

    return moved;
  }

  checkGameOver() {
    // 检查是否还有空格子
    for (let i = 0; i < this.gridSize; i++) {
      for (let j = 0; j < this.gridSize; j++) {
        if (this.grid[i][j] === 0) {
          return false;
        }
      }
    }

    // 检查是否还能合并
    for (let i = 0; i < this.gridSize; i++) {
      for (let j = 0; j < this.gridSize; j++) {
        const current = this.grid[i][j];

        // 检查右边
        if (j < this.gridSize - 1 && this.grid[i][j + 1] === current) {
          return false;
        }

        // 检查下边
        if (i < this.gridSize - 1 && this.grid[i + 1][j] === current) {
          return false;
        }
      }
    }

    this.gameOver = true;
    return true;
  }

  checkGameWon() {
    if (this.gameWon) return true;

    // 检查是否达到2048
    for (let i = 0; i < this.gridSize; i++) {
      for (let j = 0; j < this.gridSize; j++) {
        if (this.grid[i][j] === 2048) {
          this.gameWon = true;
          return true;
        }
      }
    }

    return false;
  }

  canMove() {
    // 临时存储当前状态
    const tempGrid = this.grid.map(row => [...row]);
    const tempGameOver = this.gameOver;
    const tempGameWon = this.gameWon;

    // 重置游戏状态以便测试移动
    this.gameOver = false;
    this.gameWon = false;

    // 测试所有方向
    const canMove =
      this.testMove('left') ||
      this.testMove('right') ||
      this.testMove('up') ||
      this.testMove('down');

    // 恢复状态
    this.grid = tempGrid;
    this.gameOver = tempGameOver;
    this.gameWon = tempGameWon;

    return canMove;
  }

  testMove(direction) {
    const testGrid = this.grid.map(row => [...row]);
    let moved = false;

    switch (direction) {
      case 'left':
        moved = this.moveLeft(testGrid);
        break;
      case 'right':
        moved = this.moveRight(testGrid);
        break;
      case 'up':
        moved = this.moveUp(testGrid);
        break;
      case 'down':
        moved = this.moveDown(testGrid);
        break;
    }

    return moved;
  }

  getTileColor(value) {
    const colors = {
      0: '#cdc1b4',
      2: '#eee4da',
      4: '#ede0c8',
      8: '#f2b179',
      16: '#f59563',
      32: '#f67c5f',
      64: '#f65e3b',
      128: '#edcf72',
      256: '#edcc61',
      512: '#edc850',
      1024: '#edc53f',
      2048: '#edc22e',
      4096: '#3c3a32',
      8192: '#3c3a32'
    };
    return colors[value] || '#3c3a32';
  }

  getTileTextColor(value) {
    return value <= 4 ? '#776e65' : '#f9f6f2';
  }

  getGridState() {
    return {
      grid: this.grid,
      score: this.score,
      gameOver: this.gameOver,
      gameWon: this.gameWon,
      moveCount: this.moveCount,
      canMove: this.canMove()
    };
  }

  undo() {
    // 简化版本：暂不支持撤销功能
    return false;
  }

  restart() {
    this.init();
  }

  // 获取最大瓦块数值
  getMaxTile() {
    let maxTile = 0;
    for (let i = 0; i < this.gridSize; i++) {
      for (let j = 0; j < this.gridSize; j++) {
        if (this.grid[i][j] > maxTile) {
          maxTile = this.grid[i][j];
        }
      }
    }
    return maxTile;
  }

  // 获取空格子数量
  getEmptyCellCount() {
    let count = 0;
    for (let i = 0; i < this.gridSize; i++) {
      for (let j = 0; j < this.gridSize; j++) {
        if (this.grid[i][j] === 0) {
          count++;
        }
      }
    }
    return count;
  }

  // 获取游戏统计信息
  getStats() {
    return {
      score: this.score,
      maxTile: this.getMaxTile(),
      moves: this.moveCount,
      emptyCells: this.getEmptyCellCount()
    };
  }
}