import { Container, Sprite, Assets, AnimatedSprite, Texture, Graphics, BlurFilter } from 'pixi.js';
import { IScene } from '@type/index';
import { UIContainer } from '@components/ui-container';
import { Background } from '@components/background';
import { Button } from '@components/button';
import { AnimationManager } from '@animations/animation-manager';
import { SceneManager } from '@core/scene-manager';

export class HomeScene extends Container implements IScene {
  private ui: UIContainer;
  private persistentUi: UIContainer;
  private bg: Background;
  private logo: Sprite;
  private fox: AnimatedSprite;
  private foxShadow: Graphics;
  private uiShadow: Graphics;
  private loader: Sprite;
  private playButton: Button;

  constructor() {
    super();

    this.bg = new Background('main_bg');
    this.addChild(this.bg);

    this.persistentUi = new UIContainer();
    this.addChild(this.persistentUi);

    this.ui = new UIContainer();
    this.addChild(this.ui);

    this.uiShadow = new Graphics();
    this.uiShadow.beginFill(0x000000, 0.6);
    this.uiShadow.drawEllipse(0, 50, 400, 150);
    this.uiShadow.drawEllipse(0, 100, 300, 80);
    this.uiShadow.endFill();

    const uiBlur = new BlurFilter();
    uiBlur.blur = 50;
    this.uiShadow.filters = [uiBlur];
    this.ui.addChild(this.uiShadow);

    // Logo
    this.logo = new Sprite(Assets.get('logo'));
    this.logo.anchor.set(0.5);
    this.logo.scale.set(2);
    this.logo.y = -100;
    this.ui.addChild(this.logo);

    // Fox Animation
    const foxFrames: Texture[] = [];
    for (let i = 0; i < 60; i++) {
      const frame = i.toString().padStart(3, '0');
      foxFrames.push(Assets.get(`fox_idle_${frame}`));
    }

    this.fox = new AnimatedSprite(foxFrames);
    this.fox.anchor.set(0.5, 1);
    this.fox.animationSpeed = 0.5;
    this.fox.play();

    this.fox.x = 600;
    this.fox.y = 500;
    this.fox.scale.set(1.1);
    this.fox.scale.x = -1.1;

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

    // Button
    this.playButton = new Button('PLAY NOW', () => this.onPlayClick());
    this.playButton.y = 100;
    this.playButton.alpha = 0;
    this.ui.addChild(this.playButton);

    // Loader
    this.loader = new Sprite(Assets.get('loader'));
    this.loader.anchor.set(0.5);
    this.loader.y = 50;
    this.loader.visible = false;
    this.loader.scale.set(1);
    this.ui.addChild(this.loader);
  }

  async init(): Promise<void> {
  }

  async start(): Promise<void> {
    AnimationManager.fadeIn(this.playButton, 0.5);
  }

  private onPlayClick(): void {
    this.playButton.visible = false;
    this.loader.visible = true;

    setTimeout(async () => {
      await AnimationManager.fadeOut(this.ui);
      SceneManager.goToScene('Game');
    }, 1000);
  }

  resize(width: number, height: number): void {
    this.bg.resize(width, height);
    this.ui.resize(width, height);
    this.persistentUi.resize(width, height);
  }

  destroyScene(): void {
    AnimationManager.killAnimations(this.loader);
    this.playButton.destroyComponent();
  }
}
