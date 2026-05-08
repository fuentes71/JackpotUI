import { Container } from 'pixi.js';
import { MainButton, MainButtonCallbacks } from './main-button';
import { UIPanel } from './ui-panel';

export class GameBottom extends Container {
  public balancePanel: UIPanel;
  public winPanel: UIPanel;
  public betPanel: UIPanel;
  public mainControls: MainButton;

  private balanceValue: number = 4000;
  private winValue: number = 0;
  private betValue: number = 100;

  constructor(callbacks: MainButtonCallbacks) {
    super();

    this.balancePanel = new UIPanel('label_balance', this.balanceValue, 0.6, 1.5);
    this.winPanel = new UIPanel('label_win', this.winValue, 0.8, 1.6);
    this.betPanel = new UIPanel('label_bet', this.betValue, 0.6, 1.5);
    this.mainControls = new MainButton(callbacks);
    this.mainControls.scale.set(0.65);
    this.mainControls.y = -20;

    const gap = 240;
    const offsetX = -133;

    this.winPanel.x = offsetX;
    this.balancePanel.x = offsetX - (this.winPanel.width / 2 + (gap - 20));
    this.betPanel.x = offsetX + (this.winPanel.width / 3 + gap);

    this.addChild(this.winPanel, this.balancePanel, this.betPanel);

    this.mainControls.x = 450;
    this.addChild(this.mainControls);
  }

  public updateBalance(value: number) {
    this.balanceValue = value;
    return this.balancePanel.setValue(value);
  }

  public updateWin(value: number) {
    this.winValue = value;
    return this.winPanel.setValue(value);
  }

  public updateBet(value: number) {
    this.betValue = value;
    return this.betPanel.setValue(value);
  }

  public destroyComponent(): void {
    this.mainControls.destroyComponent();
  }
}
