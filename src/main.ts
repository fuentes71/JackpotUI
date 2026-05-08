import '@styles/index.css';
import { Assets } from 'pixi.js';
import { Game } from '@core/game';
import { SceneManager } from '@core/scene-manager';
import { PreloadScene } from '@scenes/preload.scene';
import { HomeScene } from '@scenes/home.scene';
import { GameScene } from '@scenes/game.scene';

// Register all scenes upfront
SceneManager.registerScene('Preload', PreloadScene);
SceneManager.registerScene('Home', HomeScene);
SceneManager.registerScene('Game', GameScene);

// Boot the application
async function bootstrap() {
  await Game.init('game-container');

  try {
    Assets.add('preloader_bg', '/src/assets/images/preloader_bg.png');
    await Assets.load('preloader_bg');
  } catch (error) {
    console.log('Preloader background not found.');
  }

  SceneManager.goToScene('Preload');
}

bootstrap().catch(console.error);
