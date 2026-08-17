import Phaser from "phaser";

const WIDTH = 400;
const HEIGHT = 560;
const PLAYER_SPEED = 300;
const BULLET_SPEED = 500;
const ENEMY_SPEED = 90;
const SPAWN_INTERVAL_MS = 900;
const FIRE_COOLDOWN_MS = 250;

type RectBody = Phaser.GameObjects.Rectangle & { body: Phaser.Physics.Arcade.Body };

class SpaceShooterScene extends Phaser.Scene {
  private player!: RectBody;
  private bullets!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private lastFired = 0;
  private spawnTimer!: Phaser.Time.TimerEvent;
  private score = 0;
  private scoreText!: Phaser.GameObjects.Text;
  private startedAt = 0;
  private gameOver = false;
  private onGameOver: (score: number, playTime: number) => void;

  constructor(onGameOver: (score: number, playTime: number) => void) {
    super("SpaceShooterScene");
    this.onGameOver = onGameOver;
  }

  create() {
    this.physics.world.setBounds(0, 0, WIDTH, HEIGHT);

    this.player = this.add.rectangle(WIDTH / 2, HEIGHT - 40, 28, 28, 0x38bdf8) as RectBody;
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds(true);

    this.bullets = this.physics.add.group();
    this.enemies = this.physics.add.group();

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    this.scoreText = this.add.text(8, 8, "Puntaje: 0", { fontSize: "16px", color: "#ffffff" });

    this.physics.add.overlap(this.bullets, this.enemies, (bullet, enemy) => {
      (bullet as Phaser.GameObjects.GameObject).destroy();
      (enemy as Phaser.GameObjects.GameObject).destroy();
      this.score += 10;
      this.scoreText.setText(`Puntaje: ${this.score}`);
    });

    this.physics.add.overlap(this.player, this.enemies, () => {
      this.endGame();
    });

    this.spawnTimer = this.time.addEvent({
      delay: SPAWN_INTERVAL_MS,
      loop: true,
      callback: () => this.spawnEnemy(),
    });

    this.score = 0;
    this.gameOver = false;
    this.startedAt = this.time.now;
  }

  private spawnEnemy() {
    if (this.gameOver) return;
    const x = Phaser.Math.Between(20, WIDTH - 20);
    const enemy = this.add.rectangle(x, -20, 24, 24, 0xf87171) as RectBody;
    this.physics.add.existing(enemy);
    this.enemies.add(enemy);
    enemy.body.setVelocityY(ENEMY_SPEED);
  }

  update(time: number) {
    if (this.gameOver) return;

    this.player.body.setVelocityX(0);
    if (this.cursors.left?.isDown) this.player.body.setVelocityX(-PLAYER_SPEED);
    if (this.cursors.right?.isDown) this.player.body.setVelocityX(PLAYER_SPEED);

    if (this.spaceKey.isDown && time - this.lastFired > FIRE_COOLDOWN_MS) {
      this.lastFired = time;
      const bullet = this.add.rectangle(this.player.x, this.player.y - 20, 4, 12, 0xfde047) as RectBody;
      this.physics.add.existing(bullet);
      this.bullets.add(bullet);
      bullet.body.setVelocityY(-BULLET_SPEED);
    }

    this.bullets.getChildren().forEach((b) => {
      if ((b as RectBody).y < -20) b.destroy();
    });
    this.enemies.getChildren().forEach((e) => {
      if ((e as RectBody).y > HEIGHT + 20) {
        e.destroy();
        // Letting an enemy through costs nothing extra; collision is what ends the run.
      }
    });
  }

  private endGame() {
    if (this.gameOver) return;
    this.gameOver = true;
    this.spawnTimer.remove();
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
    backgroundColor: "#0f172a",
    physics: {
      default: "arcade",
      arcade: { gravity: { x: 0, y: 0 }, debug: false },
    },
    scene: new SpaceShooterScene(onGameOver),
  });

  return {
    destroy: () => game.destroy(true),
  };
}
