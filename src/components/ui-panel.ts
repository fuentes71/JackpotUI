import { Container, Text, Assets, Sprite, Graphics } from 'pixi.js';
import gsap from 'gsap';

export class UIPanel extends Container {
  private labelSprite: Sprite;
  private valueText: Text;
  private metalFrame: Graphics;
  private innerBg: Graphics;
  private glassShine: Graphics;

  constructor(labelTextureKey: string, initialValue: number, scaleFactor: number = 0.5, labelScale: number = 0.45) {
    super();

    this.metalFrame = new Graphics();
    this.addChild(this.metalFrame);

    this.innerBg = new Graphics();
    this.addChild(this.innerBg);

    this.glassShine = new Graphics();
    this.addChild(this.glassShine);

    this.scale.set(scaleFactor);

    // 4. Label
    const labelTexture = Assets.get(labelTextureKey);
    this.labelSprite = new Sprite(labelTexture);
    this.labelSprite.anchor.set(0.5);
    this.labelSprite.y = -65;
    this.labelSprite.scale.set(labelScale);
    this.addChild(this.labelSprite);

    this.valueText = new Text("", {
      fontFamily: 'Arial Black',
      fontSize: 46,
      fontWeight: '900',
      fill: ['#FFFFFF', '#39FF14'],
      stroke: 0x004400,
      strokeThickness: 5,
      dropShadow: true,
      dropShadowColor: 0x00FF00,
      dropShadowAlpha: 0.6,
      dropShadowBlur: 15,
      dropShadowDistance: 0,
    });
    this.valueText.anchor.set(0.5);
    this.valueText.y = 8;
    this.addChild(this.valueText);

    this.setValue(initialValue);
  }

  private currentDisplayValue: number = 0;
  private valueTween: gsap.core.Tween | null = null;

  setValue(value: number, animated: boolean = true): Promise<void> {
    const safeValue = isNaN(value) || value === undefined ? 0 : value;

    if (this.valueTween) this.valueTween.kill();

    return new Promise((resolve) => {
      if (!animated) {
        this.currentDisplayValue = safeValue;
        this.updateText();
        resolve();
        return;
      }

      // Animação de contagem progressiva
      const obj = { val: this.currentDisplayValue };
      this.valueTween = gsap.to(obj, {
        val: safeValue,
        duration: 0.8,
        ease: "power1.out",
        onUpdate: () => {
          this.currentDisplayValue = Math.floor(obj.val);
          this.updateText();

          this.valueText.scale.set(1.1);
          gsap.to(this.valueText.scale, { x: 1, y: 1, duration: 0.1 });
        },
        onComplete: () => {
          resolve();
        }
      });
    });
  }

  private updateText() {
    const isWinPanel = this.labelSprite.texture.baseTexture.cacheId?.includes('win');

    if (this.currentDisplayValue === 0 && isWinPanel) {
      this.valueText.text = "";
    } else {
      this.valueText.text = this.formatCurrency(this.currentDisplayValue);
    }
    this.updateWidth();
  }

  private formatCurrency(value: number): string {
    return '$ ' + value.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
  }

  private updateWidth() {
    const padding = 140;
    const requiredWidth = Math.max(340, this.valueText.width + padding);

    this.metalFrame.clear();
    this.metalFrame.beginFill(0x222222, 0.4);
    this.metalFrame.drawRoundedRect(-requiredWidth / 2 - 2, -52, requiredWidth + 4, 114, 28);
    this.metalFrame.beginFill(0xCCCCCC);
    this.metalFrame.drawRoundedRect(-requiredWidth / 2, -50, requiredWidth, 110, 26);
    this.metalFrame.beginFill(0xFFFFFF, 0.8);
    this.metalFrame.drawRoundedRect(-requiredWidth / 2, -50, requiredWidth, 15, 26);
    this.metalFrame.endFill();

    this.innerBg.clear();
    this.innerBg.beginFill(0x444444);
    this.innerBg.drawRoundedRect(-requiredWidth / 2 + 10, -42, requiredWidth - 20, 94, 20);
    this.innerBg.lineStyle(2, 0x222222, 1);
    this.innerBg.beginFill(0x000000, 1);
    this.innerBg.drawRoundedRect(-requiredWidth / 2 + 18, -36, requiredWidth - 36, 82, 14);
    this.innerBg.endFill();

    this.glassShine.clear();
    this.glassShine.beginFill(0xFFFFFF, 0.12);
    this.glassShine.drawRoundedRect(-requiredWidth / 2 + 18, -36, requiredWidth - 36, 41, 14);
    this.glassShine.endFill();
  }
}
