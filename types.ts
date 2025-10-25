
export enum GameState {
  START_SCREEN,
  PLAYING,
  ERROR,
}

export interface AdventureStep {
  story: string;
  imagePrompt: string;
  choices: string[];
  inventory: string[];
  quest: string;
}
