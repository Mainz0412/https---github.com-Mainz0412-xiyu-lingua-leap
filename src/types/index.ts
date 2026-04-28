export type ProficiencyLevel =
  | 'beginner'
  | 'hsk1-2'
  | 'hsk3-4'
  | 'hsk5-6'
  | 'advanced';

export interface PronunciationWord {
  id: number;
  chinese: string;
  pinyin: string;
  english: string;
  level: ProficiencyLevel;
  audio?: string;
}

export interface DictionaryEntry {
  id: number;
  word: string;
  pinyin: string;
  definition: string;
  example: string;
  image?: string;
  traditional?: string;
  english?: string[];
  source?: string;
}

export interface PaginatedDictionaryEntries {
  entries: DictionaryEntry[];
  total: number;
  page: number;
  per_page: number;
}

export interface CultureCourse {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  level: ProficiencyLevel;
  duration: string;
  tags: string[];
}

export interface VocabularyItem {
  id: number;
  chinese: string;
  pinyin: string;
  english: string;
  audio?: string; // Assuming audio might be part of vocabulary from API
}

export interface SceneDetail {
  id: string; // API uses string ID for scenes
  title: string;
  description: string;
  image: string;
  level: ProficiencyLevel;
  vocabulary: VocabularyItem[];
}

export interface SceneSummary {
  id: string; // API uses string ID for scenes
  title: string;
  description: string;
  image: string;
  level: ProficiencyLevel;
}

export type AppModule = 'welcome' | 'pronunciation' | 'culture' | 'scene';

export interface DuelStartResponse {
  duelId: string;
  phrase: string;
  players: string[];
  scores: Record<string, number>;
  targetScore: number;
}

export interface DuelSubmitResponse {
  score: number;
  nextPhrase: string;
  scores: Record<string, number>;
  gameOver: boolean;
  winner?: string;
}

export interface CommunityPost {
  id: number;
  author: string;
  avatar?: string;
  content: string;
  title?: string;
  image?: string;
  tags?: string[];
  timestamp: number;
  likes: number;
  comments?: number;
}

export interface CommunityComment {
  id: number;
  author: string;
  avatar?: string;
  content: string;
  timestamp: number;
}

export interface ListeningRecommendation {
  id: number;
  title: string;
  cover: string;
  playCount: number;
}

export interface ListeningCategory {
  id: number;
  name: string;
}

export interface ListeningDetail {
  id: number;
  title: string;
  cover: string;
  description: string;
  tags: string[];
  source: string;
  duration: string;
  content: string;
  mediaUrl?: string;
  likes: number;
  comments: ListeningComment[];
}

export interface ListeningComment {
  id: number;
  author: { name: string; avatar?: string };
  content: string;
  timestamp: string;
  likes: number;
}

export interface AIChatReply {
  reply: string;
}

export interface AIChatResponse {
  reply: string;
  videoUrl: string;
  recommendedQuestions: string[];
}

// HomePage相关类型
export interface HotTopic {
  id: number;
  title: string;
  icon: string;
  tag: string;
  url?: string;
}

export interface DailyPoetry {
  id: number;
  content: string;
  author: string;
  source: string;
  background?: string;
  word?: string;
}

export interface RecommendedVocabulary {
  id: number;
  word: string;
  pinyin: string;
  definition: string;
  example?: string;
}

export interface ListeningItem {
  id: string;
  title: string;
  source: string;
  icon: string;
  duration: string;
}

// 扩展社区帖子类型以支持HomePage
export interface HomePagePost {
  id: string;
  author: string;
  avatar: string;
  time: string;
  title: string;
  contentSnippet: string;
  image: string;
  tags: string[];
  likes: number;
  comments: number;
}

// DailyListeningPage相关类型
export interface DailyOverview {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
}
