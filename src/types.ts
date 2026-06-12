export interface Question {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface WrongQuestion {
  id: string;
  subject: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: "低" | "中" | "高";
  addedAt: string;
  userNote?: string; // Optional user note or comment
}

export interface RecommendedColumn {
  title: string;
  learners: string;
  imageUrl: string;
}

export interface Course {
  title: string;
  desc: string;
  progress: number; // percentage
  imageUrl: string;
  heat?: number;
}

export interface ExamPaper {
  id: string;
  title: string;
  subject: string;
  uploader: string;
  uploadTime: string;
  fileSize: string;
  downloads: number;
}
