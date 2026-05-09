import { Background } from '@components/background';
import { GameBottom } from '@components/game-botton';
import { SlotMachine } from '@components/slot-machine';
import { SoundControl } from '@components/sound-control';
import { UIContainer } from '@components/ui-container';
import { WinPopup } from '@components/win-popup';
import { AudioManager } from '@managers/audio-manager';
import { IScene } from '@type/index';
import { AnimatedSprite, Assets, BlurFilter, Container, Graphics, Texture } from 'pixi.js';

export class GameScene extends Container implements IScene {
  private ui: UIContainer;
  private persistentUi: UIContainer;
  private bg: Background;
  private fox: AnimatedSprite;
  private foxShadow: Graphics;

  private gameBottom: GameBottom;
  private slotMachine: SlotMachine;
  private winPopup: WinPopup;
  private soundControl: SoundControl;

  private balance = 4000;
  private bet = 100;
  private isWinning = false;

  private foxIdleTextures: Texture[] = [];
  private foxWinTextures: Texture[] = [];

  constructor() {
    super();

    // Background
    this.bg = new Background('main_bg');
    this.addChild(this.bg);

    // Persistent UI (matches HomeScene)
    this.persistentUi = new UIContainer();
    this.addChild(this.persistentUi);

    // Fox Animations
    for (let i = 0; i < 60; i++) {
      const frame = i.toString().padStart(3, '0');
      this.foxIdleTextures.push(Assets.get(`fox_idle_${frame}`));
    }
    for (let i = 0; i <= 60; i++) {
      const frame = i.toString().padStart(2, '0');
      this.foxWinTextures.push(Assets.get(`fox_win_${frame}`));
    }

    this.fox = new AnimatedSprite(this.foxIdleTextures);
    this.fox.anchor.set(0.5, 1);
    this.fox.animationSpeed = 0.5;
    this.fox.play();

    this.fox.x = 600;
    this.fox.y = 500;
    this.fox.scale.set(1.1);
    this.fox.scale.x = -1.1;

    // Fox Shadow
    this.foxShadow = new Graphics();
    this.foxShadow.beginFill(0x000000, 0.5);
    this.foxShadow.drawEllipse(0, 0, 140, 40);
    this.foxShadow.endFill();
    this.foxShadow.x = this.fox.x;
    this.foxShadow.y = this.fox.y - 10;

    const blurFilter = new BlurFilter();
    blurFilter.blur = 12;
    this.foxShadow.filters = [blurFilter];

    this.persistentUi.addChild(this.foxShadow);
    this.persistentUi.addChild(this.fox);

    // Game UI Container
    this.ui = new UIContainer();
    this.addChild(this.ui);

    // Slot Machine
    this.slotMachine = new SlotMachine();
    this.slotMachine.x = -500;
    this.slotMachine.y = -300;
    this.slotMachine.onWin = (symbol) => this.onSlotWin(symbol);
    this.slotMachine.onSpinEnd = () => {
      if (!this.isWinning) this.gameBottom.mainControls.spinBtn.disabled = false;
    };
    this.ui.addChild(this.slotMachine);

    const betLevels = [10, 20, 50, 100, 200, 500, 1000];

    this.gameBottom = new GameBottom({
      onSpin: async () => {
        if (this.slotMachine.isSpinning) return;
        if (this.balance >= this.bet) {
          this.balance -= this.bet;
          this.gameBottom.mainControls.spinBtn.disabled = true;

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
    this.gameBottom.y = 440;
    this.ui.addChild(this.gameBottom);

    // Win Popup
    this.winPopup = new WinPopup();
    this.winPopup.visible = false;
    this.winPopup.onComplete = () => {
      this.isWinning = false;
      this.gameBottom.mainControls.spinBtn.disabled = false;
    };
    this.addChild(this.winPopup);

    this.soundControl = new SoundControl('audio_bg_music');
    this.soundControl.x = window.innerWidth - 80;
    this.soundControl.y = 50;
    this.addChild(this.soundControl);
  }

  private onSlotWin(symbol: string): void {
    this.isWinning = true;
    if (this.fox) {
      this.fox.textures = this.foxWinTextures;
      this.fox.loop = false;
      this.fox.onComplete = () => {
        this.fox.textures = this.foxIdleTextures;
        this.fox.loop = true;
        this.fox.play();
        this.fox.onComplete = undefined;
      };
      this.fox.gotoAndPlay(0);
    }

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
    this.bg.resize(width, height);
    this.ui.resize(width, height);
    this.persistentUi.resize(width, height);
    this.winPopup.resize(width, height);
    if (this.soundControl) {
      this.soundControl.x = width - 80;
      this.soundControl.y = 50;
    }
  }

}
