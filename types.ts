export interface Character {
  id: string;
  name: string;
  description: string;
  imageUrl?: string; // URL or Base64 of the generated character reference
  isLocked?: boolean; // If true, extraction won't overwrite this character
}

export interface Project {
  id: string;
  name: string;
  style: string;
  aspectRatio: string; // New field for Global Aspect Ratio
  createdRequest: number;
  characters: Character[];
  script: ScriptData;
  storyboard: StoryboardShot[];
}

export interface ScriptData {
  content: string;
}

export interface StoryboardShot {
  id: string;
  shotType: string; // e.g., Close-up, Wide
  visualPrompt: string; // MJ/Flux
  dynamicPrompt: string; // Runway/Kling
  cameraMove: string; // Zoom, Pan, etc.
  description: string; // Chinese description
}

export enum Tab {
  PROJECT = 'project',
  SCRIPT = 'script',
  CHARACTERS = 'characters',
  STORYBOARD = 'storyboard',
}