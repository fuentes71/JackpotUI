import { AssetLoader } from '@core/asset-loader';
import { Game } from '@core/game';
import { SceneManager } from '@core/scene-manager';
import { IScene } from '@type/index';
import { Container } from 'pixi.js';

export class PreloadScene extends Container implements IScene {

  constructor() {
    super();
  }

  async init(): Promise<void> {
    const assets: Record<string, string> = {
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
      'audio_spin': '/src/assets/sounds/spin_machine.mp3',
      'audio_btn_press': '/src/assets/sounds/btn_press.mp3',
      'audio_bg_music': '/src/assets/sounds/music_background.mp3',
    };

    const coinTypes = ['Golden_coin_1', 'Golden_coin_4', 'Silver_coin_1', 'Silver_coin_4', 'Bronze_coin_1'];
    coinTypes.forEach(type => AssetLoader.addFrames(assets, `Coins/${type}`, type, 45));

    const objectTypes = ['Bank', 'Cell', 'Dynamit', 'Handcuffs', 'Safe'];
    objectTypes.forEach(type => AssetLoader.addFrames(assets, `Objects/${type}`, type, 45));

    const winTypes = ['Big_Win', 'Mega_Win', 'Super_Mega_Win', 'Total_Win'];
    winTypes.forEach(type => {
      const folderName = type === 'Super_Mega_Win' ? 'Super_MEga_Win' : type;
      AssetLoader.addFrames(assets, `Wins/${folderName}`, type, 45);
    });

    AssetLoader.addFrames(assets, 'Character/Win', 'Win', 60, 2, 'fox_win');

    await AssetLoader.load(assets);

    Game.initFox();

    await this.transitionToHome();
  }

  private async transitionToHome(): Promise<void> {
    Game.setLoaderVisible(false);
    SceneManager.goToScene('Game');
  }

  destroyScene(): void {
  }
}