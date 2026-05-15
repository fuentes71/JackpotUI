import { GameBottom } from '@components/game-bottom';
import { CoinRain } from '@components/coin-rain';
import { SlotMachine } from '@components/slot-machine';
import { SoundControl } from '@components/sound-control';
import { UIContainer } from '@components/ui-container';
import { WinPopup } from '@components/win-popup';
import { Game } from '@core/game';
import { InteractionManager } from '@managers/interaction-manager';
import { AudioManager } from '@managers/audio-manager';
import { IScene } from '@type/index';
import { Container, Text } from 'pixi.js';
import { tween, easeBackOutCustom } from '../utils/animation';

export class GameScene extends Container implements IScene {
  private ui: UIContainer;
  private persistentUi: UIContainer;

  private gameBottom: GameBottom;
  private slotMachine: SlotMachine;
  private coinRain: CoinRain;
  private winPopup: WinPopup;
  private soundControl: SoundControl;

  private balance = 4000;
  private bet = 100;
  private isWinning = false;
  private autoSpinsRemaining = 0;

  constructor() {
    super();

    this.persistentUi = new UIContainer();
    this.addChild(this.persistentUi);

    Game.setFoxAnimation('idle');

    this.ui = new UIContainer();
    Game.frontLayer.addChild(this.ui);

    this.coinRain = new CoinRain();
    this.addChild(this.coinRain);

    this.slotMachine = new SlotMachine();
    this.slotMachine.scale.set(0.8);
    this.slotMachine.onWin = (symbol) => this.onSlotWin(symbol);
    this.slotMachine.onLetterReward = (value) => {
      this.balance += value;
      this.gameBottom.updateBalance(this.balance);
      this.gameBottom.updateWin(value);
    };

    this.slotMachine.onJAKQ10Win = (spinsCount) => {
      this.prepareWinUI();
      this.gameBottom.mainControls.spinBtn.disabled = true;

      const assetId = `spin_${spinsCount}`;
      this.autoSpinsRemaining += spinsCount;
      this.winPopup.showSpecial(assetId);
    };

    this.slotMachine.onSpinEnd = () => {
      if (!this.isWinning && this.autoSpinsRemaining <= 0) {
        this.gameBottom.mainControls.spinBtn.disabled = false;
        InteractionManager.setInteractive(true);
      }
    };
    this.addChild(this.slotMachine);

    const betLevels = [10, 20, 50, 100, 200, 500, 1000];

    this.gameBottom = new GameBottom({
      onSpin: async () => {
        if (this.slotMachine.isSpinning) return;
        if (this.balance >= this.bet) {
          this.balance -= this.bet;
          this.gameBottom.mainControls.spinBtn.disabled = true;
          InteractionManager.setInteractive(false);
          await this.gameBottom.updateBalance(this.balance);
          this.slotMachine.spin();
        } else {
          this.gameBottom.mainControls.spinBtn.disabled = false;
        }
      },
      onSwitch: () => this.slotMachine.toggleSymbols(),
      onValueUp: () => {
        const currentIndex = betLevels.indexOf(this.bet);
        if (currentIndex < betLevels.length - 1) {
          this.bet = betLevels[currentIndex + 1];
          this.gameBottom.updateBet(this.bet);
        }
      },
      onValueDown: () => {
        const currentIndex = betLevels.indexOf(this.bet);
        if (currentIndex > 0) {
          this.bet = betLevels[currentIndex - 1];
          this.gameBottom.updateBet(this.bet);
        }
      }
    });
    this.gameBottom.scale.set(0.7);
    this.gameBottom.y = this.height / 2;
    this.gameBottom.x = -30;
    this.gameBottom.zIndex = 2
    this.ui.addChild(this.gameBottom);

    this.winPopup = new WinPopup();
    this.winPopup.visible = false;
    this.winPopup.onComplete = () => {
      this.isWinning = false;
      if (this.autoSpinsRemaining > 0) {
        this.slotMachine.isAutoSpinning = true;
        this.executeNextAutoSpin();
      } else {
        this.slotMachine.isAutoSpinning = false;
        this.gameBottom.mainControls.spinBtn.disabled = false;
        InteractionManager.setInteractive(true);
      }
    };
    this.ui.addChild(this.winPopup);

    this.soundControl = new SoundControl('audio_bg_music');
    this.soundControl.x = window.innerWidth - 80;
    this.soundControl.y = 50;
    this.addChild(this.soundControl);
  }

  private onSlotWin(wins: { symbol: string, row: number }[]): void {
    this.prepareWinUI();

    const symbols = wins.map(w => w.symbol);
    const totalWinAmount = this.calculateTotalWin(symbols);

    AudioManager.play('audio_win_machine');

    if (this.shouldTriggerLuckyMultiplier(symbols)) {
      const initialRows = wins.map(w => w.row);
      const winPerLine = totalWinAmount / initialRows.length;
      this.startLuckySequence(initialRows, winPerLine);
    } else {
      this.finalizeWin(totalWinAmount, 'Total_Win');
    }
  }

  private startLuckySequence(initialRows: number[], baseWin: number) {
    this.coinRain.start();
    this.slotMachine.onLuckyUpdate = (spinsLeft) => {
      Game.setFoxAnimation('win');
      if (spinsLeft > 0) setTimeout(() => this.slotMachine.nextLuckySpin(), 1500);
    };

    this.slotMachine.onLuckyEnd = (finalLinesCount) => {
      const finalWin = baseWin * finalLinesCount;
      this.triggerLuckyMultiplierVisual(finalLinesCount, finalWin);
    };

    this.slotMachine.startLuckyMultiplier(initialRows);
  }

  private executeNextAutoSpin() {
    if (this.autoSpinsRemaining <= 0) {
      this.isWinning = false;
      this.slotMachine.isAutoSpinning = false;
      this.gameBottom.mainControls.spinBtn.disabled = false;
      InteractionManager.setInteractive(true);

      this.slotMachine.onSpinEnd = () => {
        if (!this.isWinning && this.autoSpinsRemaining <= 0) {
          this.gameBottom.mainControls.spinBtn.disabled = false;
          InteractionManager.setInteractive(true);
        }
      };
      return;
    }

    if (this.balance >= 0) {
      this.autoSpinsRemaining--;
      this.slotMachine.onSpinEnd = () => {
        setTimeout(() => {
          if (!this.isWinning) this.executeNextAutoSpin();
        }, 1000);
      };

      this.slotMachine.spin();
    } else {
      this.autoSpinsRemaining = 0;
      this.executeNextAutoSpin();
    }
  }

  private triggerLuckyMultiplierVisual(multiplier: number, finalWin: number) {
    const luckyText = this.createLuckyMultiplierText(multiplier);
    this.ui.addChild(luckyText);
    this.animateLuckyMultiplier(luckyText, finalWin);
  }

  private prepareWinUI(): void {
    this.isWinning = true;
    Game.setFoxAnimation('win');
    InteractionManager.setInteractive(false);
  }

  private calculateTotalWin(symbols: string[]): number {
    return symbols.reduce((acc, symbol) => {
      const type = this.getWinType(symbol);
      const multiplier = this.getMultiplierByType(type);
      return acc + (this.bet * multiplier);
    }, 0);
  }

  private getWinType(symbol: string): 'Big_Win' | 'Mega_Win' | 'Super_Mega_Win' | 'Total_Win' {
    if (symbol.includes('Golden')) return 'Super_Mega_Win';
    if (symbol.includes('Silver')) return 'Mega_Win';
    if (symbol.includes('Bronze')) return 'Big_Win';
    if (symbol === 'Safe' || symbol === 'Bank') return 'Super_Mega_Win';
    return 'Total_Win';
  }

  private getMultiplierByType(type: string): number {
    switch (type) {
      case 'Super_Mega_Win': return 10;
      case 'Mega_Win': return 5;
      case 'Big_Win': return 2.5;
      default: return 2;
    }
  }

  private shouldTriggerLuckyMultiplier(symbols: string[]): boolean {
    return this.slotMachine.isBankTheme && symbols.length >= 2;
  }

  private createLuckyMultiplierText(multiplier: number): UIContainer {
    const luckyText = new UIContainer();
    const text = new Text(`💰 LUCKY MULTIPLIER x${multiplier}`, {
      fontFamily: 'Arial Black',
      fontSize: 130,
      fontWeight: '900',
      fill: ['#FFD700', '#FFA500', '#FF8C00'],
      stroke: 0x613D00,
      strokeThickness: 12,
      dropShadow: true,
      dropShadowColor: 0xFFD700,
      dropShadowBlur: 30,
      dropShadowDistance: 5,
    });
    text.anchor.set(0.5);
    luckyText.addChild(text);
    luckyText.position.set(0, 0);
    luckyText.alpha = 0;
    luckyText.scale.set(0.5);
    return luckyText;
  }

  private animateLuckyMultiplier(luckyText: UIContainer, finalWinAmount: number) {
    const easeBack = easeBackOutCustom(2);

    tween(luckyText, { alpha: 1, scale: 1.2 }, 0.5, easeBack, () => {
      let shakes = 0;
      const shakeOnce = () => {
        if (shakes < 10) {
          const targetX = (shakes % 2 === 0) ? 10 : -10;
          tween(luckyText, { x: targetX }, 0.05, (t) => t, () => {
            shakes++;
            shakeOnce();
          });
        } else {
          tween(luckyText, { alpha: 0, scale: 2 }, 0.5, (t) => t, () => {
            luckyText.destroy();
            this.coinRain.stop();
            this.finalizeWin(finalWinAmount, 'Super_Mega_Win');
          }, 1.0);
        }
      };
      shakeOnce();
    });
  }

  private finalizeWin(amount: number, type: 'Big_Win' | 'Mega_Win' | 'Super_Mega_Win' | 'Total_Win') {
    this.balance += amount;
    this.gameBottom.updateWin(amount);
    this.gameBottom.updateBalance(this.balance);
    this.winPopup.show(type, amount);
  }

  resize(width: number, height: number): void {
    this.ui.resize(width, height);

    if (this.slotMachine) {
      this.slotMachine.x = width / 2.4;
      this.slotMachine.y = height / 2 - 10;
    }

    this.persistentUi.resize(width, height);
    this.winPopup.resize(width, height);
    if (this.soundControl) {
      this.soundControl.x = width - 80;
      this.soundControl.y = 50;
    }
  }
}
