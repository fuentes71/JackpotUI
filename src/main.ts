import { AssetLoader } from '@core/asset-loader';
import { Game } from '@core/game';
import { SceneManager } from '@core/scene-manager';
import { GameScene } from '@scenes/game.scene';
import { PreloadScene } from '@scenes/preload.scene';
import '@styles/index.css';

SceneManager.registerScene('Preload', PreloadScene);
SceneManager.registerScene('Game', GameScene);

async function bootstrap() {
  await Game.init('game-container');
  try {
    const initialAssets: Record<string, string> = {
      'main_bg': '/src/assets/images/main_bg.png',
      'loader': '/src/assets/images/loader.svg',
      'logo': '/src/assets/images/logo.png'
    };

    AssetLoader.addFrames(initialAssets, 'Character/Idle', 'fox_idle', 60, 3);

    await AssetLoader.load(initialAssets);

    Game.setBackground('main_bg');
    Game.initFox();
    Game.setFoxAnimation('idle');
    Game.setLoaderVisible(true);
  } catch (error) {
    console.log('Initial assets not found.');
  }

  SceneManager.goToScene('Preload');
}

bootstrap().catch(console.error);
