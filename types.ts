export interface Joke {
  id: string;
  setup: string;
  punchline: string;
  visualDescription: string;
  imageUrl?: string;
  isLoadingImage: boolean;
  likes: number;
  source?: string;
}

export interface JokeResponseItem {
  setup: string;
  punchline: string;
  visualDescription: string;
  source: string;
}