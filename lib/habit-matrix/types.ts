export interface Habit {
  id: string;
  emoji: string;
  name: string;
}

export type CheckData = Record<string, boolean>;
