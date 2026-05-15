import { AnimatedSprite, Application, Assets, Sprite, Texture, Container, Graphics, BlurFilter } from 'pixi.js';
import { AssetLoader } from './asset-loader';
import { ResizeManager } from './resize-manager';
import { SceneManager } from './scene-manager';

export class Game {
  private static app: Application;
  private static backgroundContainer: Container;
  private static sceneBackContainer: Container;
  private static characterContainer: Container;
  private static sceneFrontContainer: Container;
  private static overlayContainer: Container;

  static get backLayer(): Container { return this.sceneBackContainer; }
  static get frontLayer(): Container { return this.sceneFrontContainer; }
  static get screen(): { width: number; height: number } { return this.app.screen; }

  private static persistentBg: Sprite | null = null;
  private static persistentLoader: Sprite | null = null;
  private static persistentLogo: Sprite | null = null;
  private static persistentFox: AnimatedSprite | null = null;
  private static persistentFoxShadow: Graphics | null = null;
  private static persistentFoxGlow: Graphics | null = null;

  private static foxIdleTextures: Texture[] = [];
  private static foxWinTextures: Texture[] = [];

  static async init(containerId: string): Promise<void> {
    this.app = new Application({
      resizeTo: window,
      backgroundAlpha: 0,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
      antialias: true,
    });

    const container = document.getElementById(containerId);
    if (container) {
      container.appendChild(this.app.view as HTMLCanvasElement);
    } else {
      document.body.appendChild(this.app.view as HTMLCanvasElement);
    }

    // Camadas
    this.backgroundContainer = new Container();
    this.sceneBackContainer = new Container();
    this.characterContainer = new Container();
    this.sceneFrontContainer = new Container();
    this.overlayContainer = new Container();

    this.app.stage.addChild(this.backgroundContainer);
    this.app.stage.addChild(this.sceneBackContainer);
    this.app.stage.addChild(this.characterContainer);
    this.app.stage.addChild(this.sceneFrontContainer);
    this.app.stage.addChild(this.overlayContainer);

    await AssetLoader.init();
    ResizeManager.init(this.app);
    SceneManager.init(this.sceneBackContainer);

    ResizeManager.addListener((width, height) => {
      if (this.persistentBg) {
        this.persistentBg.width = width;
        this.persistentBg.height = height;
      }
      if (this.persistentLoader) {
        this.persistentLoader.x = width / 2;
        this.persistentLoader.y = height / 2 + 50;
      }
      if (this.persistentLogo) {
        this.persistentLogo.x = width / 2;
        this.persistentLogo.y = height / 2 - 120;
      }
      if (this.persistentFox) {
        this.persistentFox.x = width / 1.3;
        this.persistentFox.y = height / 1.03;

        if (this.persistentFoxShadow) {
          this.persistentFoxShadow.x = this.persistentFox.x;
          this.persistentFoxShadow.y = this.persistentFox.y - 10;
        }
        if (this.persistentFoxGlow) {
          this.persistentFoxGlow.x = this.persistentFox.x;
          this.persistentFoxGlow.y = this.persistentFox.y - 50;
        }
      }
    });

    this.app.ticker.add((dt: number) => {
      SceneManager.update(dt);
    });
  }

  static setBackground(textureKey: string): void {
    const tex = Assets.get(textureKey);
    if (!tex) return;

    if (this.persistentBg) {
      this.persistentBg.texture = tex;
    } else {
      this.persistentBg = new Sprite(tex);
      this.persistentBg.width = this.app.screen.width;
      this.persistentBg.height = this.app.screen.height;
      this.backgroundContainer.addChild(this.persistentBg);
    }
  }

  static setLoaderVisible(visible: boolean): void {
    if (visible) {
      if (!this.persistentLoader) {
        const loaderTex = Assets.get('loader');
        if (loaderTex) {
          this.persistentLoader = new Sprite(loaderTex);
          this.persistentLoader.anchor.set(0.5);
          this.persistentLoader.scale.set(0.7);
          this.persistentLoader.x = this.app.screen.width / 2;
          this.persistentLoader.y = this.app.screen.height / 2 + 50;
          this.overlayContainer.addChild(this.persistentLoader);
        }
      }

      if (!this.persistentLogo) {
        const logoTex = Assets.get('logo');
        if (logoTex) {
          this.persistentLogo = new Sprite(logoTex);
          this.persistentLogo.anchor.set(0.5);
          this.persistentLogo.scale.set(0.5);
          this.persistentLogo.x = this.app.screen.width / 2.1;
          this.persistentLogo.y = this.app.screen.height / 2.1;
          this.overlayContainer.addChild(this.persistentLogo);
        }
      }

      if (this.persistentLoader) this.persistentLoader.visible = true;
      if (this.persistentLogo) this.persistentLogo.visible = true;
    } else {
      if (this.persistentLoader) this.persistentLoader.visible = false;
      if (this.persistentLogo) this.persistentLogo.visible = false;
    }
  }

  static initFox(): void {
    const idleTextures: Texture[] = [];
    for (let i = 0; i < 60; i++) {
      const frame = i.toString().padStart(3, '0');
      const tex = Assets.get(`fox_idle_${frame}`);
      if (tex) idleTextures.push(tex);
    }

    if (idleTextures.length > 0) {
      this.foxIdleTextures = idleTextures;
    }

    const winTextures: Texture[] = [];
    for (let i = 0; i <= 60; i++) {
      const frame = i.toString().padStart(2, '0');
      const tex = Assets.get(`fox_win_${frame}`);
      if (tex) winTextures.push(tex);
    }
    if (winTextures.length > 0) {
      this.foxWinTextures = winTextures;
    }

    if (!this.persistentFox && this.foxIdleTextures.length > 0) {
      this.persistentFoxShadow = new Graphics();
      this.persistentFoxShadow.beginFill(0x000000, 0.5);
      this.persistentFoxShadow.drawEllipse(0, 0, 140, 40);
      this.persistentFoxShadow.endFill();
      this.persistentFoxShadow.filters = [new BlurFilter(12)];
      this.characterContainer.addChild(this.persistentFoxShadow);

      this.persistentFox = new AnimatedSprite(this.foxIdleTextures);
      this.persistentFox.anchor.set(0.5, 1);
      this.persistentFox.animationSpeed = 0.5;
      this.persistentFox.scale.set(0.7);
      this.persistentFox.scale.x = -0.7;

      this.persistentFox.x = this.app.screen.width / 1.32;
      this.persistentFox.y = this.app.screen.height / 1.1;

      this.persistentFoxShadow.x = this.persistentFox.x;
      this.persistentFoxShadow.y = this.persistentFox.y - 10;

      this.persistentFox.play();
      this.characterContainer.addChild(this.persistentFox);
    } else if (this.persistentFox) {
      if (this.persistentFox.textures.length === 0 && this.foxIdleTextures.length > 0) {
        this.persistentFox.textures = this.foxIdleTextures;
        this.persistentFox.play();
      }
    }
  }

  static setFoxAnimation(type: 'idle' | 'win'): void {
    if (!this.persistentFox) return;

    if (type === 'idle') {
      this.persistentFox.textures = this.foxIdleTextures;
      this.persistentFox.loop = true;
      this.persistentFox.onComplete = undefined;
      this.persistentFox.play();
    } else {
      if (this.foxWinTextures.length > 0) {
        this.persistentFox.textures = this.foxWinTextures;
        this.persistentFox.loop = false;
        this.persistentFox.onComplete = () => {
          this.setFoxAnimation('idle');
        };
        this.persistentFox.gotoAndPlay(0);
      }
    }
  }

  static setFoxGlow(active: boolean): void {
    if (!this.persistentFox) return;

    if (active) {
      if (!this.persistentFoxGlow) {
        this.persistentFoxGlow = new Graphics();
        this.persistentFoxGlow.beginFill(0xFFD700, 0.4);
        this.persistentFoxGlow.drawCircle(0, 0, 180);
        this.persistentFoxGlow.endFill();
        this.persistentFoxGlow.filters = [new BlurFilter(40)];
        this.characterContainer.addChildAt(this.persistentFoxGlow, 0);
      }
      this.persistentFoxGlow.visible = true;
      this.persistentFoxGlow.x = this.persistentFox.x;
      this.persistentFoxGlow.y = this.persistentFox.y - 50;
    } else {
      if (this.persistentFoxGlow) this.persistentFoxGlow.visible = false;
    }
  }
}

