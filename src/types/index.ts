import { Container } from 'pixi.js';

export interface IScene extends Container {
  init?(): Promise<void> | void;
  start?(): Promise<void> | void;
  update?(delta: number): void;
  resize?(width: number, height: number): void;
  destroyScene?(): void;
}

export type SceneConstructor = new () => IScene;
