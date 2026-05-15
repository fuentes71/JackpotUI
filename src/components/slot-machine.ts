import { Container, Graphics, Ticker, Assets, AnimatedSprite, Texture, Sprite, BlurFilter } from 'pixi.js';
import { AudioManager } from '@managers/audio-manager';
import { SlotLogicManager, SpinConfig } from '@managers/slot-logic-manager';
import { LuckyMultiplierFeature } from '../features/lucky-multiplier';
import { LettersFeature } from '../features/letters-feature';
import { SpinFeature } from '../features/spin-feature';
import { tween, easeOutBack } from '../utils/animation';
import { Game } from '@core/game';

export class SlotMachine extends Container {
  private cols = 6;
  private rows = 5;
  private symbolSize = 125;
  private columnWidth = 140;

  private luckyMultiplier = new LuckyMultiplierFeature();
  private lettersFeature = new LettersFeature();
  private spinFeature = new SpinFeature();


  private isLuckyMultiplierHighRate = true;
  private isLettersFeatureActive = false;

  private winProbability = 0.05;
  private forcedWinLines = 1;
  private winningChancePerRow = 0.05;

  public get isAutoSpinning(): boolean {
    return this.spinFeature.isAutoSpinning;
  }

  public set isAutoSpinning(value: boolean) {
    this.spinFeature.isAutoSpinning = value;
  }

  public get lettersRewardsSum(): number {
    return this.lettersFeature.rewardsSum;
  }

  public get isSpinning(): boolean {
    return this.spinFeature.isSpinning;
  }

  private symbolSets = [
    ['Golden_coin_1', 'Golden_coin_4', 'Silver_coin_1', 'Silver_coin_4', 'Bronze_coin_1'],
    ['Bank', 'Cell', 'Dynamit', 'Handcuffs', 'Safe', 'letter_10', 'letter_J', 'letter_a', 'letter_k', 'letter_q']
  ];
  private currentSetIndex = 0;
  public get isBankTheme(): boolean {
    return this.currentSetIndex === 1;
  }

  private framesCache: Map<string, Texture[]> = new Map();

  private machineBg: Sprite;
  private machineGlow: Graphics;
  private reelsContainer: Container;
  private highlightsContainer: Container;
  private goldenRowsContainer: Container;
  private lockedSymbolsContainer: Container;
  private currentGrid: string[][] = [];

  public onWin?: (wins: { symbol: string, row: number }[]) => void;
  public onLuckyUpdate?: (linesCount: number, spinsLeft: number) => void;
  public onLuckyEnd?: (finalLinesCount: number) => void;
  public onSpinEnd?: () => void;
  public onLetterReward?: (value: number, total: number) => void;
  public onJAKQ10Win?: (spinsCount: number) => void;

  constructor() {
    super();

    this.machineBg = Sprite.from(Assets.get('machine_main'));
    this.machineBg.anchor.set(0.5);
    this.machineBg.x = (this.cols * this.symbolSize) / 2;
    this.machineBg.y = (this.rows * this.symbolSize) / 2 - 20;
    this.machineBg.scale.set(0.8);

    this.machineGlow = new Graphics();
    this.machineGlow.beginFill(0xFFD700, 0.4);
    this.machineGlow.drawRect(-this.machineBg.width / 2, -this.machineBg.height / 2, this.machineBg.width, this.machineBg.height);
    this.machineGlow.endFill();
    this.machineGlow.filters = [new BlurFilter(60)];
    this.machineGlow.x = this.machineBg.x;
    this.machineGlow.y = this.machineBg.y;
    this.machineGlow.visible = false;
    this.addChildAt(this.machineGlow, 0);

    this.addChild(this.machineBg);

    const logo = Sprite.from(Assets.get('logo'));
    logo.anchor.set(0.5, 0);
    logo.x = (this.cols * this.symbolSize) / 2;
    logo.y = -110;
    logo.scale.set(0.4);
    this.addChild(logo);

    const darkBg = new Graphics();
    darkBg.beginFill(0x000000, 0.6);
    darkBg.drawRect(-50, 25, this.cols * this.columnWidth, this.rows * this.symbolSize);
    darkBg.endFill();
    this.addChild(darkBg);

    this.reelsContainer = new Container();
    this.reelsContainer.x = -50;
    this.reelsContainer.y = 25;
    this.addChild(this.reelsContainer);

    this.highlightsContainer = new Container();
    this.highlightsContainer.x = -50;
    this.highlightsContainer.y = 25;
    this.addChild(this.highlightsContainer);

    this.goldenRowsContainer = new Container();
    this.goldenRowsContainer.x = -50;
    this.goldenRowsContainer.y = 25;
    this.addChild(this.goldenRowsContainer);

    this.lockedSymbolsContainer = new Container();
    this.lockedSymbolsContainer.x = -50;
    this.lockedSymbolsContainer.y = 25;
    this.addChild(this.lockedSymbolsContainer);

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
    return SlotLogicManager.getRandomSymbol(this.currentSymbols);
  }

  private createSymbol(sym: string): AnimatedSprite | Sprite {
    if (sym.startsWith('letter_') || sym.startsWith('spin_')) {
      const texture = Assets.get(sym);
      const sprite = new Sprite(texture);
      sprite.anchor.set(0.5);

      const targetSize = this.symbolSize * 0.95;
      const scale = Math.min(targetSize / sprite.width, targetSize / sprite.height);
      sprite.scale.set(scale);
      return sprite;
    }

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
    if (this.spinFeature.isSpinning) return;

    this.spinFeature.isLuckyMultiplierHighRate = this.isLuckyMultiplierHighRate;
    this.spinFeature.winProbability = this.winProbability;
    this.spinFeature.forcedWinLines = this.forcedWinLines;
    this.spinFeature.winningChancePerRow = this.winningChancePerRow;
    this.lettersFeature.isActive = this.isLettersFeatureActive;

    const wasForced = this.spinFeature.checkLuckyMultiplierTrigger(this.isBankTheme);

    this.startSpinning();

    const nextGrid = this.generateNextGrid();
    this.animateReels(nextGrid);

    this.spinFeature.resetLuckyMultiplierTrigger(wasForced);
    this.isLuckyMultiplierHighRate = this.spinFeature.isLuckyMultiplierHighRate;
  }

  private startSpinning() {
    this.spinFeature.isSpinning = true;
    AudioManager.playLoop('audio_spin');
    this.reelsContainer.removeChildren();
  }

  public startLuckyMultiplier(initialRows: number[]) {
    this.luckyMultiplier.start(initialRows, this.cols);

    this.machineGlow.visible = true;
    Game.setFoxGlow(true);

    this.updateLockedSymbols();

    initialRows.forEach(row => this.highlightWinLine(row, true));

    if (this.onLuckyUpdate) {
      this.onLuckyUpdate(this.getFullRowsCount(), this.luckyMultiplier.spinsLeft);
    }
  }

  private getFullRowsCount(): number {
    return this.luckyMultiplier.getFullRowsCount(this.cols, this.rows);
  }

  private updateLockedSymbols() {
    this.lockedSymbolsContainer.removeChildren();
    for (let cell of this.luckyMultiplier.lockedCells) {
      const [i, j] = cell.split(',').map(Number);
      const symbol = this.createSymbol('Bank');
      symbol.x = i * this.columnWidth + this.columnWidth / 2;
      symbol.y = j * this.symbolSize + this.symbolSize / 2;
      this.lockedSymbolsContainer.addChild(symbol);
    }
  }


  public nextLuckySpin() {
    if (!this.luckyMultiplier.isActive || this.luckyMultiplier.spinsLeft <= 0 || this.isSpinning) return;

    this.luckyMultiplier.nextSpin();
    this.spin();
  }

  private generateNextGrid(): string[][] {
    const config: SpinConfig = {
      cols: this.cols,
      rows: this.rows,
      symbolSets: this.symbolSets,
      currentSetIndex: this.currentSetIndex,
      winProbability: this.winProbability,
      forcedWinLines: this.forcedWinLines,
      winningChancePerRow: this.winningChancePerRow,
      isLuckyMultiplierHighRate: this.isLuckyMultiplierHighRate,
      isLuckyMode: this.luckyMultiplier.isActive,
      lockedCells: this.luckyMultiplier.lockedCells,
      isLettersFeatureActive: this.isLettersFeatureActive,
      isAutoSpinning: this.spinFeature.isAutoSpinning,
      isBankTheme: this.isBankTheme
    };

    return SlotLogicManager.generateNextGrid(config);
  }

  private animateReels(nextGrid: string[][]) {
    let reelsFinished = 0;

    for (let i = 0; i < this.cols; i++) {
      const reel = this.createReelContainer(i, nextGrid[i]);
      this.reelsContainer.addChild(reel);

      const targetY = this.calculateScrollTarget(i);

      tween(reel, { y: targetY }, 1.5 + i * 0.4, easeOutBack, () => {
        reelsFinished++;
        if (reelsFinished === this.cols) {
          this.finalizeSpin(nextGrid);
        }
      });
    }
  }

  private createReelContainer(colIndex: number, colSymbols: string[]): Container {
    const reel = new Container();
    reel.x = colIndex * this.columnWidth;

    const scrollCount = 20 + colIndex * 5;
    const targetY = scrollCount * this.symbolSize;

    for (let j = 0; j < this.rows; j++) {
      if (!this.luckyMultiplier.lockedCells.has(`${colIndex},${j}`)) {
        this.addSymbolToReel(reel, this.currentGrid[colIndex][j], j * this.symbolSize);
      }
    }

    for (let j = 0; j < this.rows; j++) {
      if (!this.luckyMultiplier.lockedCells.has(`${colIndex},${j}`)) {
        this.addSymbolToReel(reel, colSymbols[j], -targetY + j * this.symbolSize);
      }
    }

    const blurCount = scrollCount - this.rows;
    for (let k = 0; k < blurCount; k++) {
      this.addSymbolToReel(reel, this.getRandomSymbol(), -(k + 1) * this.symbolSize);
    }

    return reel;
  }

  private addSymbolToReel(reel: Container, symbol: string, yPos: number) {
    const sprite = this.createSymbol(symbol);
    sprite.x = this.columnWidth / 2;
    sprite.y = yPos + this.symbolSize / 2;
    reel.addChild(sprite);
  }

  private calculateScrollTarget(colIndex: number): number {
    return (20 + colIndex * 5) * this.symbolSize;
  }

  private finalizeSpin(nextGrid: string[][]) {
    this.currentGrid = nextGrid;
    this.drawStaticGrid();
    this.onSpinComplete();
  }

  private onSpinComplete() {
    this.spinFeature.isSpinning = false;
    AudioManager.stop('audio_spin');

    if (this.lettersFeature.isActive) {
      this.checkLettersReward();
    }

    if (this.luckyMultiplier.isActive) {
      this.handleLuckySpinComplete();
    } else {
      this.checkWin();
      if (this.onSpinEnd) this.onSpinEnd();
    }
  }

  private checkLettersReward() {
    const rewardedCells = this.lettersFeature.getRewardedCells(this.currentGrid, this.cols, this.rows);
    rewardedCells.forEach(cell => this.triggerLetterDraw(cell.col, cell.row));
  }

  private triggerLetterDraw(col: number, row: number) {
    const rewardValue = this.lettersFeature.getRandomRewardValue();
    const rewardAsset = `spin_${rewardValue}`;

    const rewardSprite = this.createSymbol(rewardAsset);
    rewardSprite.x = col * this.columnWidth + this.columnWidth / 2;
    rewardSprite.y = row * this.symbolSize + this.symbolSize / 2;
    rewardSprite.alpha = 0;
    this.highlightsContainer.addChild(rewardSprite);

    tween(rewardSprite, { alpha: 1 }, 0.5, (t) => t, () => {
      this.lettersFeature.addReward(rewardValue);
      if (this.onLetterReward) this.onLetterReward(rewardValue, this.lettersFeature.rewardsSum);

      tween(rewardSprite, { alpha: 0 }, 0.5, (t) => t, () => {
        rewardSprite.destroy();
      }, 1.5);
    });
  }

  private handleLuckySpinComplete() {
    const { newSymbols, fullRows } = this.luckyMultiplier.update(this.currentGrid, this.cols, this.rows);

    for (const j of fullRows) {
      this.highlightWinLine(j, true);
    }

    if (newSymbols) {
      this.updateLockedSymbols();
    }

    if (this.onLuckyUpdate) {
      this.onLuckyUpdate(this.getFullRowsCount(), this.luckyMultiplier.spinsLeft);
    }

    if (this.luckyMultiplier.spinsLeft <= 0) {
      this.finishLuckyMultiplier();
    } else {
      if (this.onSpinEnd) this.onSpinEnd();
    }
  }

  private finishLuckyMultiplier() {
    const finalCount = this.luckyMultiplier.getTotalMultiplier(this.cols, this.rows);
    this.luckyMultiplier.finish();

    this.machineGlow.visible = false;
    Game.setFoxGlow(false);

    this.highlightsContainer.removeChildren();
    this.goldenRowsContainer.removeChildren();
    this.lockedSymbolsContainer.removeChildren();

    if (this.onLuckyEnd) {
      this.onLuckyEnd(finalCount);
    }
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
    const wins = SlotLogicManager.checkWins(this.currentGrid, this.cols, this.rows);

    if (wins.length > 0) {
      if (this.luckyMultiplier.isActive) {
        wins.forEach(win => {
          if (win.special === 'JAKQ10') this.handleJAKQ10Win(win.row);
          else this.highlightWinLine(win.row);
        });

        if (this.onWin) {
          const normalWins = wins.filter(w => w.symbol) as { symbol: string, row: number }[];
          if (normalWins.length > 0) this.onWin(normalWins);
        }

        if (this.onSpinEnd) this.onSpinEnd();
      } else {
        this.applyCascade(wins);
      }
    } else {
      if (this.onSpinEnd) this.onSpinEnd();
    }
  }

  private applyCascade(wins: any[]) {
    const normalWins = wins.filter(w => w.symbol) as { symbol: string, row: number }[];

    wins.forEach(win => {
      if (win.special === 'JAKQ10') this.handleJAKQ10Win(win.row);
      else this.highlightWinLine(win.row);
    });

    for (let i = 0; i < this.cols; i++) {
      const reel = this.reelsContainer.children[i] as Container;
      for (let j = 0; j < this.rows; j++) {
        const symbol = reel.children[j];
        if (symbol) {
          tween(symbol, { alpha: 0, scale: 0 }, 0.4, (t) => t, () => {
            symbol.visible = false;
          });
        }
      }
    }

    setTimeout(() => {
      this.currentGrid = this.generateNextGrid();

      this.drawStaticGrid();

      for (let i = 0; i < this.cols; i++) {
        const reel = this.reelsContainer.children[i] as Container;
        const targetY = reel.y;
        reel.y -= 300;
        tween(reel, { y: targetY }, 0.6, easeOutBack);
      }

      if (normalWins.length > 0 && this.onWin) {
        this.onWin(normalWins);
      }

      if (this.onSpinEnd) {
        this.onSpinEnd();
      }
    }, 600);
  }

  private handleJAKQ10Win(row: number) {
    this.highlightWinLine(row);

    const rewardValue = this.lettersFeature.getJAKQ10RewardValue();

    if (this.onJAKQ10Win) {
      this.onJAKQ10Win(rewardValue);
    }
  }

  private highlightWinLine(rowIndex: number, permanent: boolean = false) {
    const highlight = new Graphics();
    const isGoldenRow = this.luckyMultiplier.isActive && this.luckyMultiplier.goldenRows.has(rowIndex);

    let color = 0x39FF14;
    let opacity = 0.4;

    if (this.luckyMultiplier.isActive || permanent) {
      color = 0xFFD700;
      opacity = isGoldenRow ? 0.1 : 0.2;
    }

    highlight.beginFill(color, opacity);
    highlight.drawRect(0, rowIndex * this.symbolSize, this.cols * this.columnWidth, this.symbolSize);
    highlight.endFill();

    if (permanent || this.luckyMultiplier.isActive) {
      this.highlightsContainer.addChild(highlight);
    } else {
      this.reelsContainer.addChild(highlight);
      tween(highlight, { alpha: 0 }, 2, (t) => t, () => highlight.destroy(), 1);
    }
  }
}
