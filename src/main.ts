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
    Assets.add('main_bg', '/src/assets/images/main_bg.png');
    Assets.add('loader', '/src/assets/images/loader.svg');
    Assets.add('logo', '/src/assets/images/logo.png');

    for (let i = 0; i <= 60; i++) {
      const frame = i.toString().padStart(3, '0');
      Assets.add(`fox_idle_${frame}`, `/src/assets/images/Character/Idle/fox_idle_${frame}.png`);
    }

    await Assets.load(['main_bg', 'loader', 'logo', ...Array.from({ length: 61 }, (_, i) => `fox_idle_${i.toString().padStart(3, '0')}`)]);

    Game.setBackground('main_bg');
    Game.initFox(); // Inicializa a raposa (apenas idle por enquanto)
    Game.setFoxAnimation('idle');
  } catch (error) {
    console.log('Initial assets not found.');
  }

  SceneManager.goToScene('Preload');
}

bootstrap().catch(console.error);
