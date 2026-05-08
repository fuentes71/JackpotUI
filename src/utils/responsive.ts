import { DESIGN_WIDTH, DESIGN_HEIGHT } from './constants';

export const calculateScaleFactor = (screenWidth: number, screenHeight: number): number => {
  const scaleX = screenWidth / DESIGN_WIDTH;
  const scaleY = screenHeight / DESIGN_HEIGHT;

  return Math.min(scaleX, scaleY);
};

export const calculateCoverScaleFactor = (screenWidth: number, screenHeight: number): number => {
  const scaleX = screenWidth / DESIGN_WIDTH;
  const scaleY = screenHeight / DESIGN_HEIGHT;

  return Math.max(scaleX, scaleY);
};
