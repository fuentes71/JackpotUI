import { Container, Graphics, Ticker, Assets, AnimatedSprite, Texture, Sprite } from 'pixi.js';
import { AudioManager } from '@managers/audio-manager';

function easeOutBack(t: number): number {
  const overshoot = 0.8;
  return --t * t * ((overshoot + 1) * t + overshoot) + 1;
}

function tween(
  target: any,
  props: { y?: number; alpha?: number },
  durationSeconds: number,
  ease: (t: number) => number,
  onComplete?: () => void,
  delaySeconds: number = 0
) {
  const startProps: Record<string, number> = {};
  for (const key in props) {
    startProps[key] = target[key];
  }

  let timeElapsed = -delaySeconds;

  const tick = () => {
    timeElapsed += Ticker.shared.elapsedMS / 1000;

    if (timeElapsed < 0) return;

    const progress = Math.min(timeElapsed / durationSeconds, 1);
    const easedProgress = ease(progress);

    for (const key in props) {
      const start = startProps[key];
      const end = (props as Record<string, number>)[key];
      target[key] = start + (end - start) * easedProgress;
    }

    if (progress >= 1) {
      Ticker.shared.remove(tick);
      if (onComplete) onComplete();
    }
  };

  Ticker.shared.add(tick);
}

export class SlotMachine extends Container {
  private cols = 6;
  private rows = 5;
  private symbolSize = 125;
  private columnWidth = 140;
  private _isSpinning = false;

  public get isSpinning(): boolean {
    return this._isSpinning;
  }

  private symbolSets = [
    ['Golden_coin_1', 'Golden_coin_4', 'Silver_coin_1', 'Silver_coin_4', 'Bronze_coin_1'],
    ['Bank', 'Cell', 'Dynamit', 'Handcuffs', 'Safe']
  ];
  private currentSetIndex = 0;

  private framesCache: Map<string, Texture[]> = new Map();

  private machineBg: Sprite;
  private reelsContainer: Container;
  private currentGrid: string[][] = [];
  public onWin?: (symbol: string) => void;
  public onSpinEnd?: () => void;

  constructor() {
    super();

    // 1. Machine Background Asset
    this.machineBg = Sprite.from(Assets.get('machine_main'));
    this.machineBg.anchor.set(0.5);
    this.machineBg.x = (this.cols * this.symbolSize) / 2;
    this.machineBg.y = (this.rows * this.symbolSize) / 2 - 20
    this.machineBg.scale.set(0.8);
    this.addChild(this.machineBg);

    // 2. Logo Asset
    const logo = Sprite.from(Assets.get('logo'));
    logo.anchor.set(0.5, 0);
    logo.x = (this.cols * this.symbolSize) / 2;
    logo.y = -110;
    logo.scale.set(0.4);
    this.addChild(logo);

    // 3. Reels Container
    this.reelsContainer = new Container();
    this.reelsContainer.x = -50;
    this.reelsContainer.y = 25;
    this.addChild(this.reelsContainer);

    // Initial random grid
    for (let i = 0; i < this.cols; i++) {
      this.currentGrid[i] = [];
      for (let j = 0; j < this.rows; j++) {
        this.currentGrid[i][j] = this.getRandomSymbol();
      }
    }

    this.drawStaticGrid();
    this.setupMask();

    this.pivot.set((this.cols * this.columnWidth) / 2.3, (this.rows * this.symbolSize) / 2);
  }

  private get currentSymbols(): string[] {
    return this.symbolSets[this.currentSetIndex];
  }

  private getRandomSymbol(): string {
    const symbols = this.currentSymbols;
    return symbols[Math.floor(Math.random() * symbols.length)];
  }

  private createSymbol(sym: string): AnimatedSprite {
    let frames = this.framesCache.get(sym);

    if (!frames) {
      frames = [];
      for (let i = 0; i <= 45; i++) {
        const frame = i.toString().padStart(2, '0');
        const texture = Assets.get(`${sym}_${frame}`);
        if (texture) frames.push(texture);
      }
      this.framesCache.set(sym, frames);
    }

    const animatedSprite = new AnimatedSprite(frames);
    animatedSprite.anchor.set(0.5);
    animatedSprite.animationSpeed = 0.5;
    animatedSprite.play();

    const targetSize = this.symbolSize * 0.95;
    const scale = Math.min(targetSize / animatedSprite.width, targetSize / animatedSprite.height);
    animatedSprite.scale.set(scale);

    return animatedSprite;
  }

  private setupMask() {
    const totalWidth = this.cols * this.columnWidth;
    const totalHeight = this.rows * this.symbolSize;

    const mask = new Graphics();
    mask.beginFill(0xFFFFFF);
    mask.drawRect(0, 0, totalWidth, totalHeight);
    mask.x = -50;
    mask.y = 25;
    mask.endFill();
    this.addChild(mask);
    this.reelsContainer.mask = mask;
  }

  private drawStaticGrid() {
    this.reelsContainer.removeChildren();

    for (let i = 0; i < this.cols; i++) {
      const reel = new Container();
      reel.x = i * this.columnWidth;

      for (let j = 0; j < this.rows; j++) {
        const symbol = this.createSymbol(this.currentGrid[i][j]);
        symbol.x = this.columnWidth / 2;
        symbol.y = j * this.symbolSize + this.symbolSize / 2;
        reel.addChild(symbol);
      }
      this.reelsContainer.addChild(reel);
    }
  }

  public spin() {
    if (this.isSpinning) return;
    this._isSpinning = true;

    AudioManager.playLoop('audio_spin');

    const nextGrid: string[][] = [];

    const winChance = 0.3;
    const shouldWin = Math.random() < winChance;
    const forcedWinRow = shouldWin ? Math.floor(Math.random() * this.rows) : -1;
    const forcedSymbol = shouldWin ? this.getRandomSymbol() : '';

    for (let i = 0; i < this.cols; i++) {
      nextGrid[i] = [];
      for (let j = 0; j < this.rows; j++) {
        if (j === forcedWinRow) {
          nextGrid[i][j] = forcedSymbol;
        } else {
          nextGrid[i][j] = this.getRandomSymbol();
        }
      }
    }

    this.reelsContainer.removeChildren();
    let reelsFinished = 0;

    for (let i = 0; i < this.cols; i++) {
      const reel = new Container();
      reel.x = i * this.columnWidth;

      const scrollCount = 20 + i * 5;
      const targetY = scrollCount * this.symbolSize;

      for (let k = 0; k < this.rows; k++) {
        const symbol = this.createSymbol(this.currentGrid[i][k]);
        symbol.x = this.columnWidth / 2;
        symbol.y = k * this.symbolSize + this.symbolSize / 2;
        reel.addChild(symbol);
      }

      for (let k = 0; k < this.rows; k++) {
        const symbol = this.createSymbol(nextGrid[i][k]);
        symbol.x = this.columnWidth / 2;
        symbol.y = -targetY + k * this.symbolSize + this.symbolSize / 2;
        reel.addChild(symbol);
      }

      const blurCount = scrollCount - this.rows;
      for (let k = 0; k < blurCount; k++) {
        const symbol = this.createSymbol(this.getRandomSymbol());
        symbol.x = this.columnWidth / 2;
        symbol.y = -(k + 1) * this.symbolSize + this.symbolSize / 2;
        reel.addChild(symbol);
      }

      this.reelsContainer.addChild(reel);

      tween(
        reel,
        { y: targetY },
        1.5 + i * 0.4,
        easeOutBack,
        () => {
          reelsFinished++;
          if (reelsFinished === this.cols) {
            this.currentGrid = nextGrid;
            this.drawStaticGrid();
            this.onSpinComplete();
          }
        }
      );
    }
  }

  private onSpinComplete() {
    this._isSpinning = false;

    AudioManager.stop('audio_spin');

    this.checkWin();
    if (this.onSpinEnd) this.onSpinEnd();
  }

  public toggleSymbols() {
    if (this.isSpinning) return;

    const oldSymbols = this.currentSymbols;
    this.currentSetIndex = (this.currentSetIndex + 1) % this.symbolSets.length;
    const nextSymbols = this.currentSymbols;

    for (let i = 0; i < this.cols; i++) {
      for (let j = 0; j < this.rows; j++) {
        const symbolIndex = oldSymbols.indexOf(this.currentGrid[i][j]);
        if (symbolIndex !== -1) {
          this.currentGrid[i][j] = nextSymbols[symbolIndex];
        } else {
          this.currentGrid[i][j] = this.getRandomSymbol();
        }
      }
    }

    this.drawStaticGrid();
  }

  private checkWin() {
    let won = false;

    for (let j = 0; j < this.rows; j++) {
      const firstSymbol = this.currentGrid[0][j];
      let isLineWin = true;

      for (let i = 1; i < this.cols; i++) {
        if (this.currentGrid[i][j] !== firstSymbol) {
          isLineWin = false;
          break;
        }
      }

      if (isLineWin) {
        won = true;
        this.highlightWinLine(j);
        if (this.onWin) this.onWin(firstSymbol);
      }
    }
  }

  private highlightWinLine(rowIndex: number) {
    const highlight = new Graphics();
    highlight.beginFill(0x39FF14, 0.4);
    highlight.drawRect(0, rowIndex * this.symbolSize, this.cols * this.columnWidth, this.symbolSize);
    highlight.endFill();
    this.reelsContainer.addChild(highlight);

    tween(
      highlight,
      { alpha: 0 },
      2,
      (t) => t,
      () => highlight.destroy(),
      1
    );
  }
}
