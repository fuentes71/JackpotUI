import { Container, Graphics, Text } from 'pixi.js';
import { AnimationManager } from '@animations/animation-manager';
import { InteractionManager } from '@managers/interaction-manager';
import { COLORS } from '@utils/constants';
import gsap from 'gsap';

export class Button extends Container {
  private bg: Graphics;
  private shine: Graphics;
  private buttonMask: Graphics;
  private label: Text;
  private onClick: () => void;

  constructor(text: string, onClick: () => void) {
    super();
    this.onClick = onClick;

    // Background
    this.bg = new Graphics();
    this.drawBg(COLORS.primary);
    this.addChild(this.bg);

    // Shine Effect
    this.shine = new Graphics();
    this.shine.beginFill(0xFFFFFF, 0.4);
    this.shine.drawRect(-50, -150, 100, 300);
    this.shine.endFill();
    this.shine.rotation = Math.PI / 4; // 45 degrees
    this.shine.x = -300;
    this.addChild(this.shine);

    // Mask for shine
    this.buttonMask = new Graphics();
    this.buttonMask.beginFill(0xFFFFFF);
    this.buttonMask.drawRoundedRect(-150, -50, 300, 100, 20);
    this.buttonMask.endFill();
    this.addChild(this.buttonMask);
    this.shine.mask = this.buttonMask;

    // Label
    this.label = new Text(text, {
      fontFamily: 'Arial',
      fontSize: 36,
      fontWeight: 'bold',
      fill: COLORS.textDark,
      dropShadow: true,
      dropShadowColor: 0xFFFFFF,
      dropShadowAlpha: 0.3,
      dropShadowBlur: 4,
      dropShadowDistance: 2,
    });
    this.label.anchor.set(0.5);
    this.addChild(this.label);

    this.setupInteractions();
  }

  private drawBg(color: number): void {
    this.bg.clear();
    
    // Shadow / Depth
    this.bg.beginFill(0x000000, 0.3);
    this.bg.drawRoundedRect(-155, -45, 310, 105, 25);
    this.bg.endFill();

    // Main Body
    this.bg.lineStyle(4, 0xFFFFFF, 0.5);
    this.bg.beginFill(color);
    this.bg.drawRoundedRect(-150, -50, 300, 100, 20);
    this.bg.endFill();

    // Highlight Overlay (Glass effect)
    this.bg.lineStyle(0);
    this.bg.beginFill(0xFFFFFF, 0.2);
    this.bg.drawRoundedRect(-150, -50, 300, 50, 20);
    this.bg.endFill();
  }

  private setupInteractions(): void {
    InteractionManager.bindClick(this, () => {
      this.playClickAnimation();
      this.onClick();
    });

    this.on('pointerover', () => {
      if (!InteractionManager.isInteractive) return;
      AnimationManager.hoverEnter(this, 1.1);
      this.playShineAnimation();
    });

    this.on('pointerout', () => {
      AnimationManager.hoverLeave(this, 1.0);
    });

    this.on('pointerdown', () => {
      if (!InteractionManager.isInteractive) return;
      this.drawBg(0xFFAA00); // Darker gold on press
      this.scale.set(0.95);
    });

    this.on('pointerup', () => {
      this.drawBg(COLORS.primary);
      this.scale.set(1.1);
    });
    
    this.on('pointerupoutside', () => {
      this.drawBg(COLORS.primary);
      this.scale.set(1.0);
    });
  }

  private playShineAnimation(): void {
    this.shine.x = -300;
    gsap.to(this.shine, {
      x: 300,
      duration: 0.6,
      ease: 'power2.inOut',
    });
  }

  private playClickAnimation(): void {
    AnimationManager.killAnimations(this);
    gsap.killTweensOf(this.shine);
    this.scale.set(0.9);
    AnimationManager.hoverEnter(this, 1.0);
  }

  destroyComponent(): void {
    AnimationManager.killAnimations(this);
    gsap.killTweensOf(this.shine);
  }
}
