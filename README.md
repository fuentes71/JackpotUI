# Jackpot UI

Arquitetura escalável para interface gráfica 2D focada em iGaming utilizando PixiJS, Vite, GSAP e TypeScript.

## Estrutura

- **core**: Gerenciadores centrais (App, Scenes, Assets, Resize).
- **scenes**: Cenas do jogo (ex: Preload, Home).
- **components**: Componentes visuais reusáveis (Botões, Background, etc).
- **animations**: Sistema de animações globais e wrappers GSAP.
- **managers**: Gerenciamento de features transversais (Áudio, Interações).
- **utils**: Constantes de design (tamanhos base, cores), helpers matemáticos.

## Como rodar

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
