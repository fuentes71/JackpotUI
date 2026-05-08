import { Container } from 'pixi.js';
import { IScene, SceneConstructor } from '@type/index';
import { ResizeManager } from './resize-manager';

export class SceneManager {
  private static stage: Container;
  private static currentScene: IScene | null = null;
  private static scenes: Map<string, SceneConstructor> = new Map();

  static init(stage: Container): void {
    this.stage = stage;
    
    // Listen to resizes to propagate to the active scene
    ResizeManager.addListener((width, height, _scale) => {
      if (this.currentScene?.resize) {
        this.currentScene.resize(width, height);
      }
    });
  }

  static registerScene(name: string, sceneClass: SceneConstructor): void {
    this.scenes.set(name, sceneClass);
  }

  static async goToScene(name: string): Promise<void> {
    if (this.currentScene) {
      if (this.currentScene.destroyScene) {
        this.currentScene.destroyScene();
      }
      this.stage.removeChild(this.currentScene);
      this.currentScene.destroy({ children: true });
    }

    const SceneClass = this.scenes.get(name);
    if (!SceneClass) {
      console.error(`Scene ${name} not found!`);
      return;
    }

    this.currentScene = new SceneClass();
    
    // Trigger resize manually for new scene immediately so elements are placed correctly
    if (this.currentScene.resize) {
      this.currentScene.resize(window.innerWidth, window.innerHeight);
    }
    
    // Initialize scene logic
    if (this.currentScene.init) {
      await this.currentScene.init();
    }

    this.stage.addChild(this.currentScene);

    // Call start
    if (this.currentScene.start) {
      await this.currentScene.start();
    }
  }

  static update(delta: number): void {
    if (this.currentScene?.update) {
      this.currentScene.update(delta);
    }
  }
}
