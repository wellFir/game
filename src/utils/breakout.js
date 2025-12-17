export class Breakout {
  constructor() {
    // 游戏配置
    this.canvasWidth = 800;
    this.canvasHeight = 600;

    // 等级配置：弹珠速度
    this.levels = {
      easy: { ballSpeed: 4, name: '低级' },
      medium: { ballSpeed: 6, name: '中级' },
      hard: { ballSpeed: 8, name: '高级' }
    };

    this.currentLevel = 'easy';

    // 游戏状态
    this.init();
  }

  init() {
    // 初始化弹珠
    this.ball = {
      x: this.canvasWidth / 2,
      y: this.canvasHeight - 100,
      radius: 8,
      dx: 0,
      dy: 0,
      attached: true // 弹珠初始附着在挡板上
    };

    // 初始化挡板
    this.paddle = {
      x: this.canvasWidth / 2 - 50,
      y: this.canvasHeight - 30,
      width: 100,
      height: 15,
      speed: 8
    };

    // 砖块颜色配置
    this.brickColors = [
      '#e74c3c', // 红色
      '#3498db', // 蓝色
      '#2ecc71', // 绿色
      '#f39c12', // 橙色
      '#9b59b6', // 紫色
      '#1abc9c'  // 青色
    ];

    // 初始化砖块
    this.bricks = [];
    this.createBricks();

    // 游戏状态
    this.score = 0;
    this.lives = 3;
    this.gameOver = false;
    this.gameWon = false;
    this.isPaused = false;
    this.keys = {
      left: false,
      right: false
    };
  }

  createBricks() {
    this.bricks = [];
    const rows = 6; // 6行砖块
    const cols = 10; // 10列砖块
    const brickWidth = 70;
    const brickHeight = 25;
    const padding = 5;
    const offsetTop = 60;
    const offsetLeft = (this.canvasWidth - (cols * (brickWidth + padding))) / 2;

    // 创建不规则的砖块布局
    const brickPattern = [
      [1,1,1,1,1,1,1,1,1,1], // 第1行：满
      [1,0,1,1,0,1,1,0,1,1], // 第2行：有缺口
      [1,1,0,1,1,1,1,0,1,1], // 第3行：有缺口
      [1,1,1,0,1,1,0,1,1,1], // 第4行：有缺口
      [0,1,1,1,0,0,1,1,1,0], // 第5行：两端空
      [1,0,0,1,1,1,1,0,0,1]  // 第6行：有缺口
    ];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (brickPattern[r][c] === 1) {
          const colorIndex = r % this.brickColors.length;
          this.bricks.push({
            x: c * (brickWidth + padding) + offsetLeft,
            y: r * (brickHeight + padding) + offsetTop,
            width: brickWidth,
            height: brickHeight,
            color: this.brickColors[colorIndex],
            points: (rows - r) * 10, // 越高的砖块分值越高
            hits: r < 2 ? 2 : 1, // 前两行需要击打两次
            maxHits: r < 2 ? 2 : 1
          });
        }
      }
    }
  }

  setLevel(level) {
    if (this.levels[level]) {
      this.currentLevel = level;
      this.init();
    }
  }

  startGame() {
    if (this.ball.attached && !this.gameOver && !this.gameWon) {
      const speed = this.levels[this.currentLevel].ballSpeed;
      this.ball.dx = speed * (Math.random() - 0.5) * 2; // 随机初始方向
      this.ball.dy = -speed;
      this.ball.attached = false;
    }
  }

  update(deltaTime) {
    if (this.gameOver || this.gameWon || this.isPaused) return;

    // 更新挡板位置
    if (this.keys.left && this.paddle.x > 0) {
      this.paddle.x -= this.paddle.speed;
    }
    if (this.keys.right && this.paddle.x < this.canvasWidth - this.paddle.width) {
      this.paddle.x += this.paddle.speed;
    }

    // 如果弹珠附着在挡板上，跟随挡板移动
    if (this.ball.attached) {
      this.ball.x = this.paddle.x + this.paddle.width / 2;
      this.ball.y = this.paddle.y - this.ball.radius - 5;
      return;
    }

    // 更新弹珠位置
    this.ball.x += this.ball.dx;
    this.ball.y += this.ball.dy;

    // 墙壁碰撞检测
    if (this.ball.x + this.ball.radius > this.canvasWidth || this.ball.x - this.ball.radius < 0) {
      this.ball.dx = -this.ball.dx;
    }
    if (this.ball.y - this.ball.radius < 0) {
      this.ball.dy = -this.ball.dy;
    }

    // 底部边界检测（失去生命）
    if (this.ball.y - this.ball.radius > this.canvasHeight) {
      this.loseLife();
    }

    // 挡板碰撞检测
    if (this.checkPaddleCollision()) {
      // 根据击球位置调整反弹角度
      const hitPos = (this.ball.x - (this.paddle.x + this.paddle.width / 2)) / (this.paddle.width / 2);
      this.ball.dx = hitPos * this.levels[this.currentLevel].ballSpeed;
      this.ball.dy = -Math.abs(this.ball.dy);
    }

    // 砖块碰撞检测
    this.checkBrickCollisions();

    // 检查胜利条件
    if (this.bricks.length === 0) {
      this.gameWon = true;
    }
  }

  checkPaddleCollision() {
    return this.ball.x > this.paddle.x &&
           this.ball.x < this.paddle.x + this.paddle.width &&
           this.ball.y + this.ball.radius > this.paddle.y &&
           this.ball.y - this.ball.radius < this.paddle.y + this.paddle.height;
  }

  checkBrickCollisions() {
    for (let i = this.bricks.length - 1; i >= 0; i--) {
      const brick = this.bricks[i];

      if (this.ball.x + this.ball.radius > brick.x &&
          this.ball.x - this.ball.radius < brick.x + brick.width &&
          this.ball.y + this.ball.radius > brick.y &&
          this.ball.y - this.ball.radius < brick.y + brick.height) {

        // 碰撞发生
        brick.hits--;

        if (brick.hits <= 0) {
          // 砖块被摧毁
          this.score += brick.points;
          this.bricks.splice(i, 1);
        } else {
          // 砖块受损，改变颜色
          brick.color = this.lightenColor(brick.color);
        }

        // 反弹弹珠
        const ballCenterX = this.ball.x;
        const ballCenterY = this.ball.y;
        const brickCenterX = brick.x + brick.width / 2;
        const brickCenterY = brick.y + brick.height / 2;

        const dx = ballCenterX - brickCenterX;
        const dy = ballCenterY - brickCenterY;

        if (Math.abs(dx) > Math.abs(dy)) {
          this.ball.dx = -this.ball.dx;
        } else {
          this.ball.dy = -this.ball.dy;
        }

        break; // 一次只处理一个碰撞
      }
    }
  }

  lightenColor(color) {
    // 简单的颜色变亮函数
    const colors = {
      '#e74c3c': '#ff6b6b',
      '#3498db': '#5dade2',
      '#2ecc71': '#58d68d',
      '#f39c12': '#f4d03f',
      '#9b59b6': '#bb8fce',
      '#1abc9c': '#48c9b0'
    };
    return colors[color] || color;
  }

  loseLife() {
    this.lives--;

    if (this.lives <= 0) {
      this.gameOver = true;
    } else {
      // 重置弹珠位置
      this.ball.x = this.paddle.x + this.paddle.width / 2;
      this.ball.y = this.paddle.y - this.ball.radius - 5;
      this.ball.dx = 0;
      this.ball.dy = 0;
      this.ball.attached = true;
    }
  }

  movePaddleLeft() {
    this.keys.left = true;
  }

  movePaddleRight() {
    this.keys.right = true;
  }

  stopPaddleLeft() {
    this.keys.left = false;
  }

  stopPaddleRight() {
    this.keys.right = false;
  }

  pause() {
    this.isPaused = true;
  }

  resume() {
    this.isPaused = false;
  }

  togglePause() {
    if (!this.gameOver && !this.gameWon) {
      this.isPaused = !this.isPaused;
    }
  }

  resetGame() {
    this.init();
  }

  getGameState() {
    return {
      ball: { ...this.ball },
      paddle: { ...this.paddle },
      bricks: [...this.bricks],
      score: this.score,
      lives: this.lives,
      gameOver: this.gameOver,
      gameWon: this.gameWon,
      isPaused: this.isPaused,
      currentLevel: this.currentLevel,
      levelName: this.levels[this.currentLevel].name,
      ballSpeed: this.levels[this.currentLevel].ballSpeed
    };
  }

  getLevelName() {
    return this.levels[this.currentLevel].name;
  }
}