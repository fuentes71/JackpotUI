import { Container, Graphics, Text, Assets } from 'pixi.js';
import { IScene } from '@type/index';
import { AssetLoader } from '@core/asset-loader';
import { SceneManager } from '@core/scene-manager';

export class PreloadScene extends Container implements IScene {
  private progressBg: Graphics;
  private progressBar: Graphics;
  private progressText: Text;

  constructor() {
    super();

    // Background
    const bg = new Graphics();
    bg.beginFill(0x1A1A24);
    bg.drawRect(0, 0, window.innerWidth, window.innerHeight);
    bg.endFill();
    this.addChild(bg);

    // Progress bar background
    this.progressBg = new Graphics();
    this.progressBg.beginFill(0x333344);
    this.progressBg.drawRoundedRect(-200, 0, 400, 20, 10);
    this.progressBg.endFill();
    this.progressBg.x = window.innerWidth / 2;
    this.progressBg.y = window.innerHeight / 2 + 50;
    this.addChild(this.progressBg);

    // Progress bar
    this.progressBar = new Graphics();
    this.progressBar.x = this.progressBg.x;
    this.progressBar.y = this.progressBg.y;
    this.addChild(this.progressBar);

    // Progress text
    this.progressText = new Text('Loading... 0%', {
      fontFamily: 'Arial',
      fontSize: 24,
      fill: 0xFFFFFF,
      align: 'center'
    });
    this.progressText.anchor.set(0.5);
    this.progressText.x = window.innerWidth / 2;
    this.progressText.y = window.innerHeight / 2;
    this.addChild(this.progressText);
  }

  async init(): Promise<void> {
    const assets: Record<string, string> = {
      'main_bg': '/src/assets/images/main_bg.png',
      'logo': '/src/assets/images/logo.png',
      'loader': '/src/assets/images/loader.svg',
      'total_win': '/src/assets/images/spine/Total_Win/Total_Win.json',
      'panel_bg': '/src/assets/images/panels/panel-bet.svg',
      'label_balance': '/src/assets/images/panels/balance.png',
      'label_win': '/src/assets/images/panels/win.png',
      'label_bet': '/src/assets/images/panels/bet.png',
      'btn_spin': '/src/assets/images/main_button/red_button.svg',
      'btn_change': '/src/assets/images/main_button/button_change_machine.svg',
      'btn_base_change': '/src/assets/images/main_button/base_button_change.svg',
      'btn_base_spin': '/src/assets/images/main_button/main_button.svg',
      'btn_value': '/src/assets/images/main_button/button_value.svg',
      'machine_main': '/src/assets/images/main_machine.svg',
      'btn_sound_on': 'https://unpkg.com/lucide-static@latest/icons/volume-2.svg',
      'btn_sound_off': 'https://unpkg.com/lucide-static@latest/icons/volume-x.svg',
      'audio_win_machine': '/src/assets/sounds/slot_machine.mp3',
      'audio_coins': '/src/assets/sounds/coins.mp3',
      'audio_spin': '/src/assets/sounds/spin_achine.mp3',
      'audio_btn_press': '/src/assets/sounds/btn_press.mp3',
      'audio_bg_music': '/src/assets/sounds/music_background.mp3',
    };

    const coinTypes = ['Golden_coin_1', 'Golden_coin_4', 'Silver_coin_1', 'Silver_coin_4', 'Bronze_coin_1'];
    for (const type of coinTypes) {
      for (let i = 0; i <= 45; i++) {
        const frame = i.toString().padStart(2, '0');
        assets[`${type}_${frame}`] = `/src/assets/images/Coins/${type}/${type}_${frame}.png`;
      }
    }

    const objectTypes = ['Bank', 'Cell', 'Dynamit', 'Handcuffs', 'Safe'];
    for (const type of objectTypes) {
      for (let i = 0; i <= 45; i++) {
        const frame = i.toString().padStart(2, '0');
        assets[`${type}_${frame}`] = `/src/assets/images/Objects/${type}/${type}_${frame}.png`;
      }
    }

    const winTypes = ['Big_Win', 'Mega_Win', 'Super_Mega_Win', 'Total_Win'];
    for (const type of winTypes) {
      const folderName = type === 'Super_Mega_Win' ? 'Super_MEga_Win' : type;
      for (let i = 0; i <= 45; i++) {
        const frame = i.toString().padStart(2, '0');
        assets[`${type}_${frame}`] = `/src/assets/images/Wins/${folderName}/${type}_${frame}.png`;
      }

      // animações de raposa
      for (let i = 0; i < 60; i++) {
        const frame = i.toString().padStart(3, '0');
        assets[`fox_idle_${frame}`] = `/src/assets/images/Character/Idle/fox_idle_${frame}.png`;
      }

      // animações de raposa - win
      for (let i = 0; i <= 60; i++) {
        const frame = i.toString().padStart(2, '0');
        assets[`fox_win_${frame}`] = `/src/assets/images/Character/Win/Win_${frame}.png`;
      }
    }

    await AssetLoader.load(assets, (ratio) => {
      this.updateProgress(ratio);
    });

    await this.transitionToHome();
  }

  private updateProgress(ratio: number): void {
    const percent = Math.floor(ratio * 100);
    this.progressText.text = `Loading... ${percent}%`;

    this.progressBar.clear();
    this.progressBar.beginFill(0x39FF14);
    this.progressBar.drawRoundedRect(-200, 0, 400 * ratio, 20, 10);
    this.progressBar.endFill();
  }

  private async transitionToHome(): Promise<void> {
    SceneManager.goToScene('Home');
  }

  resize(width: number, height: number): void {
    const bg = this.children[0] as Graphics;
    bg.clear();
    bg.beginFill(0x1A1A24);
    bg.drawRect(0, 0, width, height);
    bg.endFill();

    this.progressBg.x = width / 2;
    this.progressBg.y = height / 2 + 50;
    this.progressBar.x = this.progressBg.x;
    this.progressBar.y = this.progressBg.y;
    this.progressText.x = width / 2;
    this.progressText.y = height / 2;
  }

  destroyScene(): void {
  }
}
