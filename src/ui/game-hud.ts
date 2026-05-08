import '../styles/ui-panel.css';

export class GameHUD {
  private container: HTMLDivElement;
  private balanceText!: HTMLElement;
  private winText!: HTMLElement;
  private betText!: HTMLElement;

  constructor() {
    this.container = document.createElement('div');
    this.container.className = 'game-hud';
    document.body.appendChild(this.container);

    this.createPanels();
  }

  private createPanels() {
    const panelsContainer = document.createElement('div');
    panelsContainer.className = 'panels-container';
    this.container.appendChild(panelsContainer);

    this.balanceText = this.createPanel(panelsContainer, 'label_balance', '$4,000');
    this.winText = this.createPanel(panelsContainer, 'label_win', '$1,000,000');
    this.betText = this.createPanel(panelsContainer, 'label_bet', '$100');
  }

  private createPanel(parent: HTMLElement, labelKey: string, initialValue: string): HTMLElement {
    const panel = document.createElement('div');
    panel.className = 'game-panel';

    const labelPaths: Record<string, string> = {
      'label_balance': '/src/assets/images/panels/balance.png',
      'label_win': '/src/assets/images/panels/win.png',
      'label_bet': '/src/assets/images/panels/bet.png'
    };

    panel.innerHTML = `
      <img src="${labelPaths[labelKey]}" class="panel-label-img" />
      <div class="panel-frame">
        <div class="panel-visor">
          <span class="panel-text">${initialValue}</span>
        </div>
      </div>
    `;

    parent.appendChild(panel);
    return panel.querySelector('.panel-text') as HTMLElement;
  }

  public updateBalance(value: string) {
    this.balanceText.textContent = value;
  }

  public updateWin(value: string) {
    this.winText.textContent = value;
  }

  public updateBet(value: string) {
    this.betText.textContent = value;
  }

  public hide() {
    this.container.style.display = 'none';
  }

  public show() {
    this.container.style.display = 'flex';
  }
}
