import { ChallengeLevel, TaskResourceLink } from "@/types/challenge";

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  isCompleted: boolean;
  resourceLinks?: TaskResourceLink[];
}

export interface ResourceLink {
  title: string;
  type: "article" | "doc" | "video" | "exercise";
  url?: string;
}

export interface DayChallenge {
  id?: string;
  day: number;
  week: number;
  phaseId?: number;
  phaseName: string;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  whyLearn: string;
  coreMission: string;
  content?: string;
  hasSolution?: boolean;
  contentSolution?: string;
  videoUrl?: string;
  isFreePreview?: boolean;
  tasks: TaskItem[];
  keyConcepts: string[];
  mentorTip?: string;
  resources?: ResourceLink[];
  status: "completed" | "in_progress" | "locked";
}

export interface PhaseInfo {
  id: number;
  phaseId?: string;
  title: string;
  color: string;
  description: string;
  badge: string;
  totalDays?: number;
  daysNumber?: number[];
  challengeDaysSummaries?: {
    id: string;
    dayNumber: number;
    title: string;
    isFreePreview?: boolean;
  }[];
}

export interface Challenge {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  totalDays: number;
  estimatedMinutesPerDay: number;
  level: ChallengeLevel;
  category: string;
  tag: "HOT" | "NEW" | "PRO" | "RECOMMENDED";
  tagVariant: "hot" | "new" | "pro";
  colorGradient: string;
  thumbnailUrl?: string | null;
  iconName: string;
  price?: number;
  freePreviewDays?: number;
  isFree?: boolean;
  isEnrolled?: boolean;
  isPremium?: boolean;
  createdAt?: string;
  updatedAt?: string;
  phases: PhaseInfo[];
  days: DayChallenge[];
}
