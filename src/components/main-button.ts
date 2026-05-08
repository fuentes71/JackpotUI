import { Container, Sprite, Assets } from 'pixi.js';
import { UIButton } from './ui-button';
import { UIValueButton } from './ui-value-button';

export interface MainButtonCallbacks {
  onSpin: () => void;
  onSwitch: () => void;
  onValueUp: () => void;
  onValueDown: () => void;
}

export class MainButton extends Container {
  private base: Sprite;
  public spinBtn: UIButton;
  private switchBtn: UIButton;
  private btnValue: UIValueButton;

  constructor(callbacks: MainButtonCallbacks) {
    super();

    this.base = Sprite.from(Assets.get('btn_base_spin'));
    this.base.anchor.set(0.5);
    this.base.scale.set(1.2);
    this.addChild(this.base);

    // Botão de Valor (Esquerda)
    this.btnValue = new UIValueButton('btn_value', 1, callbacks.onValueUp, callbacks.onValueDown);
    this.btnValue.x = -170;
    this.btnValue.y = 20;
    this.addChild(this.btnValue);

    // Botão de Giro (Central)
    this.spinBtn = new UIButton('btn_spin', 1.2, callbacks.onSpin);
    this.spinBtn.x = 8;
    this.spinBtn.y = 5;
    this.addChild(this.spinBtn);

    // Botão de Troca (Direita)
    this.switchBtn = new UIButton('btn_change', 1, callbacks.onSwitch);
    this.switchBtn.x = 170;
    this.switchBtn.y = 15;
    this.addChild(this.switchBtn);
  }

  public destroyComponent(): void {
    this.spinBtn.destroyComponent();
    this.switchBtn.destroyComponent();
  }
}
