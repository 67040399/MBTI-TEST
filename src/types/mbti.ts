export type DimensionKey = 'EI' | 'SN' | 'TF' | 'JP';

export type Pole = 'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P';

export type MBTIGroupId = 'analysts' | 'diplomats' | 'sentinels' | 'explorers';

export type MBTICode =
  | 'INTJ'
  | 'INTP'
  | 'ENTJ'
  | 'ENTP'
  | 'INFJ'
  | 'INFP'
  | 'ENFJ'
  | 'ENFP'
  | 'ISTJ'
  | 'ISFJ'
  | 'ESTJ'
  | 'ESFJ'
  | 'ISTP'
  | 'ISFP'
  | 'ESTP'
  | 'ESFP';

export type LikertValue = -2 | -1 | 0 | 1 | 2;

export type AppPage = 'home' | 'quiz' | 'result' | 'types' | 'history';

export interface QuestionItem {
  id: number;
  dimension: DimensionKey;
  /** The pole that receives higher score when user selects "เห็นด้วยอย่างยิ่ง" (+2) */
  targetPole: Pole;
  text: string;
}

export interface MBTIGroupInfo {
  id: MBTIGroupId;
  nameEn: string;
  nameTh: string;
  tagline: string;
  description: string;
  codes: MBTICode[];
  image: string;
  accentHex: string;
  softBg: string;
  borderHex: string;
  textHex: string;
}

export interface PersonalityProfile {
  code: MBTICode;
  group: MBTIGroupId;
  titleEn: string;
  titleTh: string;
  motto: string;
  shortSummary: string;
  description: string;
  strengths: string[];
  weaknesses: string[];
  socialStyle: string;
  workStyle: string;
  relationships: string;
  careers: string[];
  growthTips: string[];
  compatibleWith: MBTICode[];
  traits: string[];
}

export interface DimensionScore {
  dimension: DimensionKey;
  poleA: Pole;
  poleB: Pole;
  labelA: string;
  labelB: string;
  scoreA: number;
  scoreB: number;
  maxScore: number;
  pctA: number;
  pctB: number;
  dominant: Pole | null; // null when tied (exact 50/50)
  marginPct: number; // Math.abs(pctA - pctB)
  isTie: boolean;
  isBorderline: boolean; // marginPct <= 14 (i.e. within 57/43)
}

export type UncertaintyLevel = 'clear' | 'moderate' | 'high';

export interface TestResultRecord {
  id: string;
  createdAt: string;
  nickname: string;
  /** Standard 4-letter code for display (or primary candidate if tied) */
  code: MBTICode;
  /** Display pattern showing '?' when tied, e.g., "IN?P" or "INFP" */
  rawPattern: string;
  /** All equally high-scoring codes if there are exact ties */
  candidateCodes: MBTICode[];
  hasTie: boolean;
  uncertaintyLevel: UncertaintyLevel;
  uncertaintyDimensions: DimensionKey[];
  dimensions: Record<DimensionKey, DimensionScore>;
  totalQuestions: number;
}

export interface QuizProgress {
  answers: Record<number, LikertValue>;
  currentIndex: number;
  nickname: string;
  updatedAt: string;
}
