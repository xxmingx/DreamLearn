import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config();

// Define core interfaces matching frontend structures
export interface ExamPaper {
  id: string;
  title: string;
  subject: string;
  uploader: string;
  uploadTime: string;
  fileSize: string;
  downloads: number;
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
  userNote?: string;
}

export interface QuizQuestion {
  id?: string | number;
  subject: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Feedback {
  id?: string | number;
  category: string;
  content: string;
  createdAt?: string;
}

export interface UserProfile {
  id: string;
  username: string;
  avatar: string;
  uid: string;
}

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  avatar: string;
  uid: string;
  createdAt?: string;
}

// Initial mock datasets for fallback
const mockPapers: ExamPaper[] = [
  { id: "1", title: "2025年大一高等数学（上）期末高频重点模拟卷.pdf", subject: "高等数学", uploader: "高数金牌学长", uploadTime: "2026-06-11", fileSize: "1.4 MB", downloads: 142 },
  { id: "2", title: "大学物理（下册）简谐振动与波动光学专项模考卷.pdf", subject: "大学物理", uploader: "物理学委会", uploadTime: "2026-06-10", fileSize: "950 KB", downloads: 88 },
  { id: "3", title: "2025年考研英语一真题深度分类题型训练精编版.pdf", subject: "考研英语", uploader: "考研上岸达人", uploadTime: "2026-06-09", fileSize: "2.1 MB", downloads: 215 },
  { id: "4", title: "中国近代史纲要2025年重点大纲极速通关必刷卷.pdf", subject: "中国近代史", uploader: "近代史课代表", uploadTime: "2026-06-08", fileSize: "720 KB", downloads: 194 }
];

const mockWrongQuestions: WrongQuestion[] = [
  {
    id: "wrong-1",
    subject: "高等数学",
    question: "设极限常数求算：当 $x \\to 0$ 时，其等价无穷小 $\\ln(1 + x) \\sim x$。对极限 $\\lim_{x \\to 0} \\frac{\\ln(1 + 2x)}{\\sin(3x)}$ 的计算，多位同学误区在错认比例系数，求该极限的值。",
    options: ["1/2", "2/3", "1", "3/2"],
    correctIndex: 1,
    difficulty: "高",
    addedAt: "2026-06-01T10:00:00Z",
    explanation: "利用等价无穷小代换，当 $x \\to 0$ 时，$\\ln(1 + 2x) \\sim 2x$，$\\sin(3x) \\sim 3x$。因此分子分母直接代换得到极限为 $2x / 3x = 2/3$。许多人在系数中粗心计算导致失分。",
    userNote: "概念模糊"
  },
  {
    id: "wrong-2",
    subject: "大学物理",
    question: "如图，一长为 $L$ 的轻绳悬挂着一质量为 $M$ 的均质细杆，悬挂位置发生微小偏移时对固有振动周期的讨论，根据能量守恒其在重力摆动力矩下的等效长计算错漏。",
    options: [" $T = 2\\pi \\sqrt{\\frac{L}{g}}$ ", " $T = 2\\pi \\sqrt{\\frac{2L}{3g}}$ ", " $T = 2\\pi \\sqrt{\\frac{L}{2g}}$ ", " $T = 2\\pi \\sqrt{\\frac{3L}{4g}}$ "],
    correctIndex: 1,
    difficulty: "中",
    addedAt: "2026-06-05T14:30:00Z",
    explanation: "由于细杆悬挂时，根据复摆周期公式 $T = 2\\pi \\sqrt{\\frac{I}{mgd}}$，其中 $I = \\frac{1}{3} m L^2$ 是绕悬挂端之转动惯量，重心距 $d = \\frac{1}{2} L$。代入化简即得 $T = 2\\pi \\sqrt{\\frac{\\frac{1}{3} m L^2}{mg \\frac{L}{2}}} = 2\\pi \\sqrt{\\frac{2L}{3g}}$。",
    userNote: "公式遗漏"
  },
  {
    id: "wrong-3",
    subject: "考研英语",
    question: "Choose a proper contextual synonym corresponding to: 'The newly implemented curriculum has some **tangible** social impact.'",
    options: ["spiritual", "abstract", "concrete & touchable", "destructive"],
    correctIndex: 2,
    difficulty: "中",
    addedAt: "2026-06-09T09:12:00Z",
    explanation: "'Tangible' means capable of being touched; real or concrete. In higher English testing contexts, it serves as the antonym of intangible/abstract.",
    userNote: "词意混淆"
  },
  {
    id: "wrong-4",
    subject: "中国近代史",
    question: "关于近代洋务运动性质，某些同学忽视了其阶级历史局限，将洋务派兴办民用企业的根本驱动力分析出现方向偏离。洋务派创办民用工业的根本目的在于：",
    options: ["发展资本主义商品经济", "抵制西方国家的经济侵略", "建立近代化军事力量", "维护和巩固清王朝的封建统治"],
    correctIndex: 3,
    difficulty: "低",
    addedAt: "2026-06-10T11:00:00Z",
    explanation: "洋务派属于封建地主阶级，其兴办军事工业 and 民用工业，其根本目的始终是为了‘自强’与‘求富’，借以维护和巩固清王朝的封建等级统治，而非推动真正的社会制度变革。",
    userNote: "史实理解偏倚"
  }
];

const mockQuizQuestions: QuizQuestion[] = [
  // 高等数学
  { subject: "高等数学", question: "设重要极限 $\\lim_{x \\to 0} \\frac{e^{3x} - 1}{x}$，其极限值为：", options: ["1", "3", "0", "1/3"], correctIndex: 1, explanation: "由等价无穷小代换，当 $u \\to 0$ 时，$e^u - 1 \\sim u$。此处 $u = 3x$，故原式为 $\\lim_{x \\to 0} \\frac{3x}{x} = 3$。" },
  { subject: "高等数学", question: "设连续函数 $f(x)$ 满足 $\\int_0^1 (x^2 + 2f(x)) dx = 2$，且已知 $\\int_0^1 f(x)dx = c$，求 $c$ 的值：", options: ["c=5/6", "c=1", "c=2/3", "c=2"], correctIndex: 0, explanation: "因为 $\\int_0^1 x^2 dx = [\\frac{x^3}{3}]_0^1 = \\frac{1}{3}$。代入条件 $\\frac{1}{3} + 2c = 2 \\Rightarrow 2c = \\frac{5}{3} \\Rightarrow c = \\frac{5}{6}$。" },
  { subject: "高等数学", question: "设 $y = 3^x \\ln(x)$，在点 $x=1$ 处的导数值 $y'(1)$ 是：", options: ["3", "3\\ln 3", "0", "1"], correctIndex: 0, explanation: "利用乘积求导法则：$y' = 3^x \\ln 3 \\ln(x) + \\frac{3^x}{x}$。代入 $x=1$，由于 $\\ln(1)=0$，所以 $y'(1) = 0 + \\frac{3^1}{1} = 3$。" },
  { subject: "高等数学", question: "若 $\\int f(x)dx = x^2 e^{2x} + C$，则原函数 $f(x)$ 等于：", options: ["2xe^{2x}", "x e^{2x}(2+2x)", "x^2 e^{2x}", "2x e^{2x}(1+x)"], correctIndex: 3, explanation: "$f(x) = (x^2 e^{2x})' = (2x)e^{2x} + x^2(2e^{2x}) = e^{2x}(2x + 2x^2) = 2x e^{2x}(1+x)$。" },
  { subject: "高等数学", question: "曲面 $z = x^2 + 2y^2$ 在点 $(1, 1, 3)$ 处的切平面方程为：", options: ["2x + 4y - z = 3", "x + y - z = -1", "4x + 2y - z = 3", "2x + 2y - z = 1"], correctIndex: 0, explanation: "法向量 $\\vec{n} = (2, 4, -1)$。曲面切平面定义公式 $2(x-1) + 4(y-1) - (z-3) = 0 \\Rightarrow 2x + 4y - z = 3$。" },
  // 大学物理
  { subject: "大学物理", question: "简谐振动系统的总机械能 $E$ 正比于什么？", options: ["振幅的平方 $A^2$", "振幅 $A$", "角频率的倒数", "物体的质量平方"], correctIndex: 0, explanation: "总机械能 $E = \\frac{1}{2} k A^2$，其中 $k$ 是弹性系数。因此系统的总能量与系统振幅的平方正比。" },
  { subject: "大学物理", question: "一列简谐横波在弹性介质中传播，已知波速 $u$。若质点振动的角频率增大一倍，该波的波长 $\\lambda$ 将：", options: ["增大一倍", "减小到原先的一半", "保持不变", "增大两倍"], correctIndex: 1, explanation: "因波速 $u = \\lambda \\cdot f$ 由介质决定，质点角频率 $\\omega = 2\\pi f$ 增大一倍，即频率 $f$ 增大一倍。要保持波速 $u$ 不变，波长 $\\lambda = u / f$ 将减小到原来的一半。" },
  { subject: "大学物理", question: "在热力学中，关于理想气体内能的描述，正确的是：", options: ["内能只取决于气体的温度", "内能只取决于气体的体积", "内能只取决于气体的压强", "内能由温度 and 体积共同决定"], correctIndex: 0, explanation: "对于理想气体，其分子间无相互作用，分子势能为零。故理想气体的内能仅是温度的单值函数。" },
  { subject: "大学物理", question: "静电场中，关于电势与电场强度的关系，正确的是：", options: ["场强为零的地方电势也一定为零", "电势为零的地方场强也一定为零", "场强相等的地方电势必定相等", "场强方向总是指向电势降低最快的方向"], correctIndex: 3, explanation: "根据梯度关系 $\\vec{E} = -\\nabla V$，电场强度方向总是指向电势降低最快的方向。" },
  { subject: "大学物理", question: "在双缝干涉实验中，若用单色红光代替单色蓝光，则干涉条纹的间距将：", options: ["变宽", "变窄", "不变", "条纹消失"], correctIndex: 0, explanation: "条纹间距公式为 $\\Delta x = \\frac{L}{d} \\lambda$。红光的波长比蓝光长，因此其条纹间距将变宽。" },
  // 考研英语
  { subject: "考研英语", question: "We must carefully analyze the latent danger in this system. The word 'latent' most nearly means:", options: ["obvious", "hidden", "deadly", "negligible"], correctIndex: 1, explanation: "Latent means present but not active, visible or obvious; hidden, such as latent heat, latent capability." },
  { subject: "考研英语", question: "The economic downturn has triggered a ________ decline in consumer confidence index.", options: ["conspicuous", "mysterious", "suspicious", "tedious"], correctIndex: 0, explanation: "Conspicuous means highly visible or noticeable; a 'conspicuous decline' is a remarkable/obvious decline." },
  { subject: "考研英语", question: "Despite the hardship, she persisted ________ pursuing her dream of becoming a researcher.", options: ["on", "at", "in", "with"], correctIndex: 2, explanation: "Persist in doing something is a standard grammar collocation, meaning to continue steadfastly." },
  { subject: "考研英语", question: "His explanation was so ________ that everyone in the conference hall expressed confusion.", options: ["explicit", "ambiguous", "lucid", "straightforward"], correctIndex: 1, explanation: "Ambiguous means open to more than one interpretation or unclear, which corresponds to the audience's 'confusion'." },
  { subject: "考研英语", question: "The newly established environment policy is expected to ________ clean energy technology.", options: ["accelerate", "accumulate", "accommodate", "accomplish"], correctIndex: 0, explanation: "Accelerate means to increase speed or hasten development. Here, it fits accelerating transition/development of clean technology." },
  // 中国近代史
  { subject: "中国近代史", question: "1840年鸦片战争后，中国社会开始发生根本性的变化，逐步演变为：", options: ["封建社会", "半殖民地半封建社会", "资本主义社会", "社会主义社会"], correctIndex: 1, explanation: "鸦片战争是中国近代史的开端。战后中国逐步沦为半殖民地半封建社会。" },
  { subject: "中国近代史", question: "近代中国睁眼看世界的第一人以及他编撰的地理名著是：", options: ["魏源《海国图志》", "林则徐《四洲志》", "严复《天演论》", "孙中山《建国方略》"], correctIndex: 1, explanation: "林则徐是近代中国睁眼看世界的第一人。他在广州主持编译了《四洲志》，为魏源编写《海国图志》奠定了基础。" },
  { subject: "中国近代史", question: "洋务运动时期，洋务派提出的根本指导思想/口号是：", options: ["自强、求富", "中体西用", "民主与科学", "师夷长技以制夷"], correctIndex: 1, explanation: "洋务运动的根本指导思想是“中学为体，西学为用”（中体西用），而其具体实践口号为“自强”和“求富”。" },
  { subject: "中国近代史", question: "在中国近代史上，标志着新民主主义革命开端的历史事件是：", options: ["辛亥革命", "五四运动", "中国共产党成立", "南昌起义"], correctIndex: 1, explanation: "1919年爆发的五四运动，无产阶级作为独立的政治力量登上历史舞台，标志着新民主主义革命的开端。" },
  { subject: "中国近代史", question: "提出“物竞天择，适者生存”社会进化论思想，翻译《天演论》的近代著名启蒙思想家是：", options: ["康有为", "梁启康", "严复", "谭嗣同"], correctIndex: 2, explanation: "严复是中国近代史上杰出的启蒙思想家、翻译家，他翻译了赫胥黎的《天演论》，向国人传递了适者生存的进化论思想，起到了极大的启蒙作用。" }
];

export interface IDataService {
  getPapers(): Promise<ExamPaper[]>;
  uploadPaper(paper: { title: string; subject: string; uploader: string; fileSize: string }): Promise<ExamPaper>;
  downloadPaper(id: string): Promise<{ downloads: number; paper: ExamPaper }>;
  getWrongQuestions(): Promise<WrongQuestion[]>;
  addWrongQuestion(question: Omit<WrongQuestion, "addedAt">): Promise<WrongQuestion>;
  deleteWrongQuestion(id: string): Promise<boolean>;
  updateWrongQuestionNote(id: string, note: string): Promise<WrongQuestion>;
  getQuizQuestions(subject: string, count: number): Promise<QuizQuestion[]>;
  submitFeedback(category: string, content: string): Promise<Feedback>;
  registerUser(user: { username: string; passwordHash: string; avatar: string; uid: string }): Promise<UserProfile>;
  getUserByUsername(username: string): Promise<User | null>;
  updateUserProfile(uid: string, username: string, avatar: string): Promise<UserProfile>;
}

// Memory Mock Store implementation
class MemoryDataService implements IDataService {
  private papers = [...mockPapers];
  private wrongQuestions = [...mockWrongQuestions];
  private quizQuestions = [...mockQuizQuestions];
  private feedbacks: Feedback[] = [];
  private users: User[] = [];

  async getPapers(): Promise<ExamPaper[]> {
    return this.papers;
  }

  async uploadPaper(paper: { title: string; subject: string; uploader: string; fileSize: string }): Promise<ExamPaper> {
    const newPaper: ExamPaper = {
      id: String(this.papers.length + 1),
      title: paper.title,
      subject: paper.subject,
      uploader: paper.uploader || "匿名学长",
      uploadTime: new Date().toISOString().substring(0, 10),
      fileSize: paper.fileSize,
      downloads: 0
    };
    this.papers.unshift(newPaper);
    return newPaper;
  }

  async downloadPaper(id: string): Promise<{ downloads: number; paper: ExamPaper }> {
    const paper = this.papers.find(p => p.id === id);
    if (!paper) throw new Error("Paper not found");
    paper.downloads += 1;
    return { downloads: paper.downloads, paper };
  }

  async getWrongQuestions(): Promise<WrongQuestion[]> {
    return this.wrongQuestions;
  }

  async addWrongQuestion(question: Omit<WrongQuestion, "addedAt">): Promise<WrongQuestion> {
    const newWrong: WrongQuestion = {
      ...question,
      addedAt: new Date().toISOString()
    };
    // Ensure we don't duplicate by ID
    this.wrongQuestions = this.wrongQuestions.filter(q => q.id !== question.id);
    this.wrongQuestions.unshift(newWrong);
    return newWrong;
  }

  async deleteWrongQuestion(id: string): Promise<boolean> {
    const lengthBefore = this.wrongQuestions.length;
    this.wrongQuestions = this.wrongQuestions.filter(q => q.id !== id);
    return this.wrongQuestions.length < lengthBefore;
  }

  async updateWrongQuestionNote(id: string, note: string): Promise<WrongQuestion> {
    const question = this.wrongQuestions.find(q => q.id === id);
    if (!question) throw new Error("Wrong question not found");
    question.userNote = note;
    return question;
  }

  async getQuizQuestions(subject: string, count: number): Promise<QuizQuestion[]> {
    const filtered = this.quizQuestions.filter(q => q.subject === subject);
    const selected = filtered.length > 0 ? filtered : this.quizQuestions.filter(q => q.subject === "高等数学");
    return selected.slice(0, count);
  }

  async submitFeedback(category: string, content: string): Promise<Feedback> {
    const newFeedback: Feedback = {
      id: this.feedbacks.length + 1,
      category,
      content,
      createdAt: new Date().toISOString()
    };
    this.feedbacks.push(newFeedback);
    return newFeedback;
  }

  async registerUser(user: { username: string; passwordHash: string; avatar: string; uid: string }): Promise<UserProfile> {
    const newUser: User = {
      id: String(this.users.length + 1),
      username: user.username,
      passwordHash: user.passwordHash,
      avatar: user.avatar,
      uid: user.uid,
      createdAt: new Date().toISOString()
    };
    this.users.push(newUser);
    return {
      id: newUser.id,
      username: newUser.username,
      avatar: newUser.avatar,
      uid: newUser.uid
    };
  }

  async getUserByUsername(username: string): Promise<User | null> {
    return this.users.find(u => u.username === username) || null;
  }

  async updateUserProfile(uid: string, username: string, avatar: string): Promise<UserProfile> {
    const user = this.users.find(u => u.uid === uid);
    if (!user) throw new Error("User not found");
    user.username = username;
    user.avatar = avatar;
    return {
      id: user.id,
      username: user.username,
      avatar: user.avatar,
      uid: user.uid
    };
  }
}

// Supabase DB implementation
class SupabaseDataService implements IDataService {
  private client;

  constructor(url: string, key: string) {
    this.client = createClient(url, key);
  }

  async getPapers(): Promise<ExamPaper[]> {
    const { data, error } = await this.client
      .from("exam_papers")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      console.error("Supabase getPapers error:", error.message);
      throw error;
    }

    return (data || []).map(p => ({
      id: String(p.id),
      title: p.title,
      subject: p.subject,
      uploader: p.uploader,
      uploadTime: p.upload_time,
      fileSize: p.file_size,
      downloads: p.downloads
    }));
  }

  async uploadPaper(paper: { title: string; subject: string; uploader: string; fileSize: string }): Promise<ExamPaper> {
    const { data, error } = await this.client
      .from("exam_papers")
      .insert([
        {
          title: paper.title,
          subject: paper.subject,
          uploader: paper.uploader || "匿名学长",
          file_size: paper.fileSize
        }
      ])
      .select();

    if (error) {
      console.error("Supabase uploadPaper error:", error.message);
      throw error;
    }

    const p = data[0];
    return {
      id: String(p.id),
      title: p.title,
      subject: p.subject,
      uploader: p.uploader,
      uploadTime: p.upload_time,
      fileSize: p.file_size,
      downloads: p.downloads
    };
  }

  async downloadPaper(id: string): Promise<{ downloads: number; paper: ExamPaper }> {
    // 1. Fetch current downloads
    const { data: selectData, error: selectError } = await this.client
      .from("exam_papers")
      .select("*")
      .eq("id", parseInt(id))
      .single();

    if (selectError) {
      console.error("Supabase downloadPaper fetch error:", selectError.message);
      throw selectError;
    }

    const newDownloads = (selectData.downloads || 0) + 1;

    // 2. Update downloads
    const { data: updateData, error: updateError } = await this.client
      .from("exam_papers")
      .update({ downloads: newDownloads })
      .eq("id", parseInt(id))
      .select()
      .single();

    if (updateError) {
      console.error("Supabase downloadPaper update error:", updateError.message);
      throw updateError;
    }

    const p = updateData;
    const paper: ExamPaper = {
      id: String(p.id),
      title: p.title,
      subject: p.subject,
      uploader: p.uploader,
      uploadTime: p.upload_time,
      fileSize: p.file_size,
      downloads: p.downloads
    };

    return { downloads: newDownloads, paper };
  }

  async getWrongQuestions(): Promise<WrongQuestion[]> {
    const { data, error } = await this.client
      .from("wrong_questions")
      .select("*")
      .order("added_at", { ascending: false });

    if (error) {
      console.error("Supabase getWrongQuestions error:", error.message);
      throw error;
    }

    return (data || []).map(q => ({
      id: q.id,
      subject: q.subject,
      question: q.question,
      options: q.options,
      correctIndex: q.correct_index,
      explanation: q.explanation,
      difficulty: q.difficulty,
      addedAt: q.added_at,
      userNote: q.user_note
    }));
  }

  async addWrongQuestion(question: Omit<WrongQuestion, "addedAt">): Promise<WrongQuestion> {
    const { data, error } = await this.client
      .from("wrong_questions")
      .upsert([
        {
          id: question.id,
          subject: question.subject,
          question: question.question,
          options: question.options,
          correct_index: question.correctIndex,
          explanation: question.explanation,
          difficulty: question.difficulty,
          user_note: question.userNote
        }
      ])
      .select();

    if (error) {
      console.error("Supabase addWrongQuestion error:", error.message);
      throw error;
    }

    const q = data[0];
    return {
      id: q.id,
      subject: q.subject,
      question: q.question,
      options: q.options,
      correctIndex: q.correct_index,
      explanation: q.explanation,
      difficulty: q.difficulty,
      addedAt: q.added_at,
      userNote: q.user_note
    };
  }

  async deleteWrongQuestion(id: string): Promise<boolean> {
    const { error } = await this.client
      .from("wrong_questions")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Supabase deleteWrongQuestion error:", error.message);
      throw error;
    }

    return true;
  }

  async updateWrongQuestionNote(id: string, note: string): Promise<WrongQuestion> {
    const { data, error } = await this.client
      .from("wrong_questions")
      .update({ user_note: note })
      .eq("id", id)
      .select();

    if (error) {
      console.error("Supabase updateWrongQuestionNote error:", error.message);
      throw error;
    }

    if (!data || data.length === 0) throw new Error("Question not found or update failed");

    const q = data[0];
    return {
      id: q.id,
      subject: q.subject,
      question: q.question,
      options: q.options,
      correctIndex: q.correct_index,
      explanation: q.explanation,
      difficulty: q.difficulty,
      addedAt: q.added_at,
      userNote: q.user_note
    };
  }

  async getQuizQuestions(subject: string, count: number): Promise<QuizQuestion[]> {
    const { data, error } = await this.client
      .from("quiz_questions")
      .select("*")
      .eq("subject", subject);

    if (error || !data || data.length === 0) {
      console.warn("Supabase getQuizQuestions missing or error. Falling back to local array.", error?.message);
      // Fallback to memory list
      const filtered = mockQuizQuestions.filter(q => q.subject === subject);
      return (filtered.length > 0 ? filtered : mockQuizQuestions.filter(q => q.subject === "高等数学")).slice(0, count);
    }

    // Shuffle and pick `count` questions
    const shuffled = [...data].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count).map(q => ({
      id: q.id,
      subject: q.subject,
      question: q.question,
      options: q.options,
      correctIndex: q.correct_index,
      explanation: q.explanation
    }));
  }

  async submitFeedback(category: string, content: string): Promise<Feedback> {
    const { data, error } = await this.client
      .from("feedbacks")
      .insert([{ category, content }])
      .select();

    if (error) {
      console.error("Supabase submitFeedback error:", error.message);
      throw error;
    }

    const f = data[0];
    return {
      id: f.id,
      category: f.category,
      content: f.content,
      createdAt: f.created_at
    };
  }

  async registerUser(user: { username: string; passwordHash: string; avatar: string; uid: string }): Promise<UserProfile> {
    const { data, error } = await this.client
      .from("users")
      .insert([
        {
          username: user.username,
          password: user.passwordHash,
          avatar: user.avatar,
          uid: user.uid
        }
      ])
      .select();

    if (error) {
      console.error("Supabase registerUser error:", error.message);
      throw error;
    }

    const u = data[0];
    return {
      id: String(u.id),
      username: u.username,
      avatar: u.avatar,
      uid: u.uid
    };
  }

  async getUserByUsername(username: string): Promise<User | null> {
    const { data, error } = await this.client
      .from("users")
      .select("*")
      .eq("username", username)
      .maybeSingle();

    if (error) {
      console.error("Supabase getUserByUsername error:", error.message);
      throw error;
    }

    if (!data) return null;

    return {
      id: String(data.id),
      username: data.username,
      passwordHash: data.password,
      avatar: data.avatar,
      uid: data.uid,
      createdAt: data.created_at
    };
  }

  async updateUserProfile(uid: string, username: string, avatar: string): Promise<UserProfile> {
    const { data, error } = await this.client
      .from("users")
      .update({ username, avatar })
      .eq("uid", uid)
      .select();

    if (error) {
      console.error("Supabase updateUserProfile error:", error.message);
      throw error;
    }

    if (!data || data.length === 0) throw new Error("User not found or update failed");

    const u = data[0];
    return {
      id: String(u.id),
      username: u.username,
      avatar: u.avatar,
      uid: u.uid
    };
  }
}

// Select appropriate service based on environment variables
const isSupabaseConfigured = 
  process.env.SUPABASE_URL && 
  process.env.SUPABASE_URL !== "YOUR_SUPABASE_URL" &&
  process.env.SUPABASE_URL.startsWith("http") &&
  process.env.SUPABASE_ANON_KEY &&
  process.env.SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY";

export let db: IDataService;

if (isSupabaseConfigured) {
  console.log("🚀 Supabase credentials detected. Connecting to database...");
  db = new SupabaseDataService(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);
} else {
  console.warn("⚠️  Supabase URL or Anon Key is missing or invalid. Falling back to Local Memory Store!");
  db = new MemoryDataService();
}
