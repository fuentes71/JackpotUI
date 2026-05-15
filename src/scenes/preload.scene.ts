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
      'label_balance': '/assets/images/panels/balance.png',
      'label_win': '/assets/images/panels/win.png',
      'label_bet': '/assets/images/panels/bet.png',
      'btn_spin': '/assets/images/main_button/red_button.svg',
      'btn_change': '/assets/images/main_button/button_change_machine.svg',
      'btn_base_change': '/assets/images/main_button/base_button_change.svg',
      'btn_base_spin': '/assets/images/main_button/main_button.svg',
      'btn_value': '/assets/images/main_button/button_value.svg',
      'machine_main': '/assets/images/main_machine.svg',
      'btn_sound_on': 'https://unpkg.com/lucide-static@latest/icons/volume-2.svg',
      'btn_sound_off': 'https://unpkg.com/lucide-static@latest/icons/volume-x.svg',
      'audio_win_machine': '/assets/sounds/slot_machine.mp3',
      'audio_coins': '/assets/sounds/coins.mp3',
      'audio_spin': '/assets/sounds/spin_machine.mp3',
      'audio_btn_press': '/assets/sounds/btn_press.mp3',
      'audio_bg_music': '/assets/sounds/music_background.mp3',
      'letter_10': '/assets/images/letters/letter_10.png',
      'letter_J': '/assets/images/letters/letter_J.png',
      'letter_a': '/assets/images/letters/letter_a.png',
      'letter_k': '/assets/images/letters/letter_k.png',
      'letter_q': '/assets/images/letters/letter_q.png',
      'spin_3': '/assets/images/spin_3.png',
      'spin_8': '/assets/images/spin_8.png',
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
}