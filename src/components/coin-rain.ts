import { Container, Sprite, Ticker, Assets } from 'pixi.js';

export class CoinRain extends Container {
  private coins: (Sprite & { userData?: { speed: number, rotSpeed: number } })[] = [];
  private pool: (Sprite & { userData?: { speed: number, rotSpeed: number } })[] = [];
  private isActive = false;
  private spawnChance = 0.3;

  constructor() {
    super();
  }

  public start() {
    if (this.isActive) return;
    this.isActive = true;
    Ticker.shared.add(this.update, this);
  }

  public stop() {
    this.isActive = false;
    Ticker.shared.remove(this.update, this);
    this.coins.forEach(c => {
      c.visible = false;
      this.pool.push(c);
    });
    this.coins = [];
  }

  private update() {
    if (!this.isActive) return;

    if (Math.random() < this.spawnChance) {
      this.spawnCoin();
    }

    for (let i = this.coins.length - 1; i >= 0; i--) {
      const coin = this.coins[i];
      if (coin.userData) {
        coin.y += coin.userData.speed;
        coin.rotation += coin.userData.rotSpeed;
      }

      if (coin.y > 1200) {
        coin.visible = false;
        this.pool.push(coin);
        this.coins.splice(i, 1);
      }
    }
  }

  private spawnCoin() {
    let coin: Sprite & { userData?: { speed: number, rotSpeed: number } };

    if (this.pool.length > 0) {
      coin = this.pool.pop()!;
      coin.visible = true;
    } else {
      coin = Sprite.from(Assets.get('Golden_coin_1_00'));
      coin.anchor.set(0.5);
      this.addChild(coin);
    }

    coin.x = Math.random() * 1920;
    coin.y = -100;
    coin.scale.set(0.15 + Math.random() * 0.25);
    coin.rotation = Math.random() * Math.PI * 2;
    coin.alpha = 0.6 + Math.random() * 0.4;

    coin.userData = {
      speed: 4 + Math.random() * 8,
      rotSpeed: (Math.random() - 0.5) * 0.15
    };

    this.coins.push(coin);
  }
}
