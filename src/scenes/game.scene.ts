import { GameBottom } from '@components/game-botton';
import { SlotMachine } from '@components/slot-machine';
import { SoundControl } from '@components/sound-control';
import { UIContainer } from '@components/ui-container';
import { WinPopup } from '@components/win-popup';
import { Game } from '@core/game';
import { InteractionManager } from '@managers/interaction-manager';
import { AudioManager } from '@managers/audio-manager';
import { IScene } from '@type/index';
import { Container } from 'pixi.js';

export class GameScene extends Container implements IScene {
  private ui: UIContainer;
  private persistentUi: UIContainer;

  private gameBottom: GameBottom;
  private slotMachine: SlotMachine;
  private winPopup: WinPopup;
  private soundControl: SoundControl;

  private balance = 4000;
  private bet = 100;
  private isWinning = false;

  constructor() {
    super();

    this.persistentUi = new UIContainer();
    this.addChild(this.persistentUi);

    Game.setFoxAnimation('idle');

    this.ui = new UIContainer();
    Game.frontLayer.addChild(this.ui);

    this.slotMachine = new SlotMachine();
    this.slotMachine.scale.set(0.8);
    this.slotMachine.onWin = (symbol) => this.onSlotWin(symbol);
    this.slotMachine.onSpinEnd = () => {
      if (!this.isWinning) {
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
          console.log("Insufficient balance!");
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
    this.gameBottom.scale.set(0.9);
    this.gameBottom.y = this.height / 1.45;
    this.gameBottom.x = -150;
    this.gameBottom.zIndex = 2
    this.ui.addChild(this.gameBottom);

    this.winPopup = new WinPopup();
    this.winPopup.visible = false;
    this.winPopup.onComplete = () => {
      this.isWinning = false;
      this.gameBottom.mainControls.spinBtn.disabled = false;
      InteractionManager.setInteractive(true);
    };
    this.ui.addChild(this.winPopup);

    this.soundControl = new SoundControl('audio_bg_music');
    this.soundControl.x = window.innerWidth - 80;
    this.soundControl.y = 50;
    this.addChild(this.soundControl);
  }

  private onSlotWin(symbol: string): void {
    this.isWinning = true;
    Game.setFoxAnimation('win');
    InteractionManager.setInteractive(false);

    let winType: 'Big_Win' | 'Mega_Win' | 'Super_Mega_Win' | 'Total_Win' = 'Total_Win';

    if (symbol.includes('Golden')) winType = 'Super_Mega_Win';
    else if (symbol.includes('Silver')) winType = 'Mega_Win';
    else if (symbol.includes('Bronze')) winType = 'Big_Win';
    else if (symbol === 'Safe' || symbol === 'Bank') winType = 'Super_Mega_Win';

    let multiplier = 0;
    if (winType === 'Super_Mega_Win') multiplier = 10;
    else if (winType === 'Mega_Win') multiplier = 5;
    else if (winType === 'Big_Win') multiplier = 2.5;
    else multiplier = 2;

    const winAmount = this.bet * multiplier;

    AudioManager.play('audio_win_machine');

    this.balance += winAmount;
    this.gameBottom.updateWin(winAmount);
    this.gameBottom.updateBalance(this.balance);

    this.winPopup.show(winType, winAmount);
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
