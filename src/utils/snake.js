export class SnakeGame {
  constructor() {
    this.gridSize = 20;
    this.cellSize = 20;
    this.boardSize = this.gridSize;
    this.snake = [{ x: 10, y: 10 }];
    this.direction = { x: 0, y: 0 };
    this.nextDirection = { x: 0, y: 0 };
    this.food = this.generateFood();
    this.score = 0;
    this.gameOver = false;
    this.isPaused = false;
    this.level = 1;
    this.moveInterval = 150; // 默认移动间隔
    this.lastMoveTime = 0;

    // 颜色定义
    this.snakeColor = '#4CAF50';
    this.foodColor = '#FF5722';
  }

  init() {
    this.snake = [{ x: 10, y: 10 }];
    this.direction = { x: 0, y: 0 };
    this.nextDirection = { x: 0, y: 0 };
    this.food = this.generateFood();
    this.score = 0;
    this.gameOver = false;
    this.isPaused = false;
  }

  setLevel(level) {
    this.level = Math.max(1, Math.min(5, level));
    // 等级越高，移动速度越快（间隔越短）
    this.moveInterval = 200 - (this.level - 1) * 35;
  }

  generateFood() {
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * this.boardSize),
        y: Math.floor(Math.random() * this.boardSize)
      };
    } while (this.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));

    return newFood;
  }

  setDirection(x, y) {
    // 如果蛇还没有开始移动，允许任何方向
    if (this.direction.x === 0 && this.direction.y === 0) {
      this.nextDirection = { x, y };
      this.lastMoveTime = performance.now();
      return;
    }

    // 防止蛇直接掉头
    if (this.direction.x === -x && this.direction.y === -y) {
      return;
    }
    this.nextDirection = { x, y };
  }

  update(currentTime = 0) {
    if (this.gameOver || this.isPaused) return;

    // 如果蛇还没有开始移动，不进行更新
    if (this.direction.x === 0 && this.direction.y === 0) return;

    const deltaTime = currentTime - this.lastMoveTime;

    if (deltaTime >= this.moveInterval) {
      this.move();
      this.lastMoveTime = currentTime;
    }
  }

  move() {
    // 更新方向
    this.direction = { ...this.nextDirection };

    // 计算新的头部位置
    const head = { ...this.snake[0] };
    head.x += this.direction.x;
    head.y += this.direction.y;

    // 检查墙壁碰撞
    if (head.x < 0 || head.x >= this.boardSize ||
        head.y < 0 || head.y >= this.boardSize) {
      this.gameOver = true;
      return;
    }

    // 检查自身碰撞
    if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
      this.gameOver = true;
      return;
    }

    // 将新头部添加到蛇身
    this.snake.unshift(head);

    // 检查是否吃到食物
    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 10 * this.level;
      this.food = this.generateFood();
    } else {
      // 如果没有吃到食物，移除尾部
      this.snake.pop();
    }
  }

  getBoardState() {
    const state = Array(this.boardSize).fill().map(() => Array(this.boardSize).fill(0));

    // 绘制食物
    state[this.food.y][this.food.x] = 2;

    // 绘制蛇
    this.snake.forEach((segment, index) => {
      if (index === 0) {
        // 蛇头
        state[segment.y][segment.x] = 3;
      } else {
        // 蛇身
        state[segment.y][segment.x] = 1;
      }
    });

    return state;
  }

  // 开始游戏（首次移动）
  start() {
    if (this.direction.x === 0 && this.direction.y === 0) {
      this.setDirection(1, 0); // 默认向右移动
    }
  }
}