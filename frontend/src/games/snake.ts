import Phaser from "phaser";

const GRID = 20;
const COLS = 20;
const ROWS = 16;
const WIDTH = GRID * COLS;
const HEIGHT = GRID * ROWS;
const STEP_MS = 120;

type Point = { x: number; y: number };
type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

class SnakeScene extends Phaser.Scene {
  private snake: Point[] = [];
  private direction: Direction = "RIGHT";
  private nextDirection: Direction = "RIGHT";
  private food: Point = { x: 0, y: 0 };
  private graphics!: Phaser.GameObjects.Graphics;
  private scoreText!: Phaser.GameObjects.Text;
  private score = 0;
  private startedAt = 0;
  private lastStep = 0;
  private gameOver = false;
  private onGameOver: (score: number, playTime: number) => void;

  constructor(onGameOver: (score: number, playTime: number) => void) {
    super("SnakeScene");
    this.onGameOver = onGameOver;
  }

  create() {
    this.graphics = this.add.graphics();
    this.scoreText = this.add.text(8, 8, "Puntaje: 0", {
      fontSize: "16px",
      color: "#ffffff",
    });

    this.resetGame();

    const cursors = this.input.keyboard!.createCursorKeys();
    this.input.keyboard!.on("keydown", (e: KeyboardEvent) => {
      this.setDirection(e.key);
    });
    // keep cursors reference alive for potential future use / linting
    void cursors;
  }

  private resetGame() {
    this.snake = [
      { x: 5, y: 8 },
      { x: 4, y: 8 },
      { x: 3, y: 8 },
    ];
    this.direction = "RIGHT";
    this.nextDirection = "RIGHT";
    this.score = 0;
    this.gameOver = false;
    this.startedAt = this.time.now;
    this.lastStep = this.time.now;
    this.placeFood();
    this.scoreText.setText("Puntaje: 0");
  }

  private setDirection(key: string) {
    const opposite: Record<Direction, Direction> = {
      UP: "DOWN",
      DOWN: "UP",
      LEFT: "RIGHT",
      RIGHT: "LEFT",
    };
    const map: Record<string, Direction> = {
      ArrowUp: "UP",
      ArrowDown: "DOWN",
      ArrowLeft: "LEFT",
      ArrowRight: "RIGHT",
      w: "UP",
      s: "DOWN",
      a: "LEFT",
      d: "RIGHT",
    };
    const dir = map[key];
    if (dir && dir !== opposite[this.direction]) {
      this.nextDirection = dir;
    }
  }

  private placeFood() {
    let point: Point;
    do {
      point = {
        x: Phaser.Math.Between(0, COLS - 1),
        y: Phaser.Math.Between(0, ROWS - 1),
      };
    } while (this.snake.some((s) => s.x === point.x && s.y === point.y));
    this.food = point;
  }

  update(time: number) {
    if (this.gameOver) return;
    if (time - this.lastStep < STEP_MS) {
      this.draw();
      return;
    }
    this.lastStep = time;
    this.direction = this.nextDirection;

    const head = { ...this.snake[0] };
    if (this.direction === "UP") head.y -= 1;
    if (this.direction === "DOWN") head.y += 1;
    if (this.direction === "LEFT") head.x -= 1;
    if (this.direction === "RIGHT") head.x += 1;

    const hitWall = head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS;
    const hitSelf = this.snake.some((s) => s.x === head.x && s.y === head.y);

    if (hitWall || hitSelf) {
      this.endGame();
      return;
    }

    this.snake.unshift(head);

    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 10;
      this.scoreText.setText(`Puntaje: ${this.score}`);
      this.placeFood();
    } else {
      this.snake.pop();
    }

    this.draw();
  }

  private draw() {
    this.graphics.clear();
    this.graphics.fillStyle(0x1f2937, 1);
    this.graphics.fillRect(0, 0, WIDTH, HEIGHT);

    this.graphics.fillStyle(0xef4444, 1);
    this.graphics.fillRect(this.food.x * GRID, this.food.y * GRID, GRID - 1, GRID - 1);

    this.graphics.fillStyle(0x22c55e, 1);
    this.snake.forEach((segment, i) => {
      this.graphics.fillStyle(i === 0 ? 0x4ade80 : 0x22c55e, 1);
      this.graphics.fillRect(segment.x * GRID, segment.y * GRID, GRID - 1, GRID - 1);
    });
  }

  private endGame() {
    this.gameOver = true;
    const playTime = (this.time.now - this.startedAt) / 1000;
    this.onGameOver(this.score, Math.max(playTime, 0.1));
  }
}

export async function createGame(
  parent: HTMLDivElement,
  onGameOver: (score: number, playTime: number) => void
) {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    width: WIDTH,
    height: HEIGHT,
    parent,
    backgroundColor: "#111827",
    scene: new SnakeScene(onGameOver),
  });

  return {
    destroy: () => game.destroy(true),
  };
}
