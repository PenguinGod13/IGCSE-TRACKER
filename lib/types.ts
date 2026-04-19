export interface AOCommentary {
  comments: string;
  strengths: string[];
  improvements: string[];
}

export interface EssayFeedback {
  estimatedMark: number;      // out of 25
  level: number;              // 1–5
  levelDescriptor: string;    // e.g. "Relevant and supported"
  ao1: AOCommentary;
  ao2: AOCommentary;
  ao3: AOCommentary;
  ao4: AOCommentary;
  overallSummary: string;
  topTips: string[];
}

export interface EssayEntry {
  id: string;
  title: string;
  text: string;
  question: string;
  markScheme: string;
  submittedAt: string;
  feedback: EssayFeedback;
}
