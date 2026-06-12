import React, { useState, useEffect } from "react";
import { 
  BookOpen, 
  Search, 
  Award, 
  Bolt, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  Filter, 
  Calendar, 
  Grid, 
  Plus, 
  Trash2, 
  Sparkles, 
  FileText, 
  ArrowLeft, 
  Check, 
  HelpCircle,
  HelpCircle as QuestionIcon,
  ChevronDown,
  Upload,
  BookMarked,
  Clock,
  TrendingUp,
  RotateCcw,
  User,
  MessageSquare,
  Download,
  Star,
  Settings
} from "lucide-react";
import { initialCourses, initialColumns, initialWrongQuestions } from "./data";
import { Course, RecommendedColumn, WrongQuestion, Question, ExamPaper } from "./types";

export default function App() {
  // Navigation tabs: 'home' (梦学), 'quiz' (刷题), 'wrong-book' (错题本)
  const [activeTab, setActiveTab] = useState<"home" | "quiz" | "wrong-book">("home");

  // Core States
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [wrongQuestions, setWrongQuestions] = useState<WrongQuestion[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Quiz Mode States
  const [isQuizMode, setIsQuizMode] = useState(false);
  const [quizSubject, setQuizSubject] = useState("高等数学");
  const [quizCategory, setQuizCategory] = useState("每日挑战");
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isAnswered, setIsAnswered] = useState<Record<number, boolean>>({});
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New manual wrong-question draft states
  const [manualInput, setManualInput] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isAddWrongModalOpen, setIsAddWrongModalOpen] = useState(false);

  // Filter wrong questions state
  const [difficultyFilter, setDifficultyFilter] = useState<string>("全部");
  const [subjectFilter, setSubjectFilter] = useState<string>("全部");

  // AI Review Summary state
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [aiReviewSummary, setAiReviewSummary] = useState<{ summary: string; keyPoints: string[] } | null>(null);

  // Expanded subject view in Wrong Book
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState("");

  // Daily Streak Simulation
  const [streakDays, setStreakDays] = useState(7);
  const [studyTimeToday, setStudyTimeToday] = useState(35); // in minutes
  const [solvedTodayCount, setSolvedTodayCount] = useState(42);

  // Shared Exam Papers States
  const [examPapers, setExamPapers] = useState<ExamPaper[]>([]);
  const [loadingPapers, setLoadingPapers] = useState(false);
  const [uploadPaperTitle, setUploadPaperTitle] = useState("");
  const [uploadPaperSubject, setUploadPaperSubject] = useState("高等数学");
  const [uploadPaperUploader, setUploadPaperUploader] = useState("");

  // User Profile States
  const [isProfileView, setIsProfileView] = useState(false);
  const [username, setUsername] = useState("国商院高数课代表");
  const [userUid, setUserUid] = useState("104829375");
  const [userAvatar, setUserAvatar] = useState("https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150");
  
  // Active Profile Subsections: null | 'edit' | 'feedback' | 'favorites' | 'downloads' | 'settings'
  const [activeProfileSection, setActiveProfileSection] = useState<string | null>(null);

  // States for Profile Forms
  const [editNameInput, setEditNameInput] = useState("国商院高数课代表");
  const [editAvatarSelected, setEditAvatarSelected] = useState("https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150");
  const [feedbackCategory, setFeedbackCategory] = useState("系统建议");
  const [feedbackContent, setFeedbackContent] = useState("");
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  // Settings Toggles
  const [eyeCareMode, setEyeCareMode] = useState(false);
  const [autoDownloadWifi, setAutoDownloadWifi] = useState(true);
  const [instantNotify, setInstantNotify] = useState(true);

  // Download center documents downloaded history
  const [downloadedPapers, setDownloadedPapers] = useState<{ id: string; title: string; time: string; size: string }[]>([
    { id: "1", title: "2025年大一高等数学（上）期末高频重点模拟卷.pdf", time: "今天 14:32", size: "1.4 MB" }
  ]);

  // Favorite Items List
  const [starredCourses, setStarredCourses] = useState<{ id: string; title: string; desc: string; progress: number }[]>([
    { id: "c1", title: "现代网页设计实战与交互精粹", desc: "第12节：响应式网格布局基础", progress: 85 },
    { id: "c2", title: "高等数学A期末冲刺全套必考精解", desc: "第8节：第二类曲面积分的高阶技巧", progress: 68 }
  ]);

  const fetchPapers = async () => {
    setLoadingPapers(true);
    try {
      const res = await fetch("/api/papers");
      const data = await res.json();
      if (data.status === "success" && data.papers) {
        setExamPapers(data.papers);
      }
    } catch (err) {
      console.error("Failed to fetch papers", err);
    } finally {
      setLoadingPapers(false);
    }
  };

  const fetchWrongQuestions = async () => {
    try {
      const res = await fetch("/api/wrong-questions");
      const data = await res.json();
      if (data.status === "success" && data.questions) {
        setWrongQuestions(data.questions);
      }
    } catch (err) {
      console.error("Failed to fetch wrong questions", err);
    }
  };

  useEffect(() => {
    fetchPapers();
    fetchWrongQuestions();
  }, []);

  const handleUploadPaper = async () => {
    if (!uploadPaperTitle.trim()) {
      triggerToast("请输入试卷名称");
      return;
    }
    const fileSizeStr = selectedFile 
      ? (selectedFile.size > 1024 * 1024 
          ? (selectedFile.size / (1024 * 1024)).toFixed(1) + " MB" 
          : (selectedFile.size / 1024).toFixed(0) + " KB")
      : "512 KB";

    try {
      const response = await fetch("/api/upload-paper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: uploadPaperTitle.trim(),
          subject: uploadPaperSubject,
          uploader: uploadPaperUploader.trim() || "匿名学长",
          fileSize: fileSizeStr
        })
      });
      const data = await response.json();
      if (data.status === "success") {
        setExamPapers([data.paper, ...examPapers]);
        setUploadPaperTitle("");
        setUploadPaperUploader("");
        setSelectedFile(null);
        setFileBase64(null);
        setIsUploadModalOpen(false);
        triggerToast("🎉 试卷上传成功！已同步至云端共享库供大家下载");
      } else {
        triggerToast("上传失败: " + data.message);
      }
    } catch (err) {
      console.error(err);
      triggerToast("试卷上传失败，请重试");
    }
  };

  const handleDownloadPaper = async (paperId: string, paperTitle: string) => {
    try {
      const res = await fetch(`/api/download-paper/${paperId}`, { method: "POST" });
      const data = await res.json();
      if (data.status === "success") {
        setExamPapers(prev => prev.map(p => p.id === paperId ? { ...p, downloads: data.downloads } : p));
        triggerToast(`📥 正在准备《${paperTitle}》的下载包...`);
        
        // Simulating the file download file trigger effect
        setTimeout(() => {
          triggerToast(`✅ 已成功免费下载《${paperTitle}》！`);
          // Append to Download history in profile center
          setDownloadedPapers(prev => {
            if (prev.some(d => d.id === paperId)) return prev;
            const now = new Date();
            const timeStr = `今天 ${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
            return [{
              id: paperId,
              title: paperTitle,
              time: timeStr,
              size: data.paper?.fileSize || "1.2 MB"
            }, ...prev];
          });
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      triggerToast("下载请求遇到异常");
    }
  };

  // Trigger Toast helper
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Helper: Convert File to Base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        setFileBase64(base64.split(",")[1]); // extract actual raw output base64 sequence
      };
      reader.readAsDataURL(file);
      triggerToast(`已选择照片: ${file.name}，可立即触发AI极速解析`);
    }
  };

  // Drag and Drop files support
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        setFileBase64(base64.split(",")[1]);
      };
      reader.readAsDataURL(file);
      triggerToast(`拖放导入照片成功: ${file.name}`);
    }
  };

  // Dynamic Quiz generator from local / remote backend
  const startCustomQuiz = async (subject: string, category: string) => {
    setQuizSubject(subject);
    setQuizCategory(category);
    setLoadingQuiz(true);
    setIsQuizMode(true);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setIsAnswered({});
    setQuizScore(null);

    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, category, count: 5 })
      });
      const data = await res.json();
      if (data.questions && data.questions.length > 0) {
        setQuizQuestions(data.questions);
      } else {
        throw new Error("No questions retrieved");
      }
    } catch (err) {
      console.error(err);
      triggerToast("请求题库失败，已为您自动加载离线精选题库。");
    } finally {
      setLoadingQuiz(false);
    }
  };

  // Submit AI Review summary request
  const fetchAiReviewSummary = async () => {
    if (wrongQuestions.length === 0) {
      triggerToast("目前还没有错题可供总结哦！快去多刷两道题吧。");
      return;
    }
    setIsReviewOpen(true);
    setReviewLoading(true);
    try {
      const res = await fetch("/api/review-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wrongQuestions: wrongQuestions })
      });
      const data = await res.json();
      setAiReviewSummary(data);
    } catch (err) {
      console.error(err);
      triggerToast("AI分析发生异常，已启动智能离线学习指南");
    } finally {
      setReviewLoading(false);
    }
  };

  // Parse simulated Image & text to generate exact customizable high-friction subjective test
  const triggerAiOcrParsing = async () => {
    if (!manualInput && !fileBase64) {
      triggerToast("请输入错题的文字描述或上传一张错题草稿照片");
      return;
    }
    setIsParsing(true);
    try {
      const response = await fetch("/api/parse-wrong-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inputText: manualInput,
          imageBytes: fileBase64 || undefined,
          mimeType: selectedFile?.type || "image/png"
        })
      });
      const data = await response.json();

      const newWrong: WrongQuestion = {
        id: `ocr-${Date.now()}`,
        subject: data.subject || "高等数学",
        question: data.question || "无法识别的试题文字，请手动查改",
        options: data.options || ["A", "B", "C", "D"],
        correctIndex: typeof data.correctIndex === "number" ? data.correctIndex : 1,
        explanation: data.explanation || "未提供解析",
        difficulty: (data.difficulty as any) || "中",
        addedAt: new Date().toISOString(),
        userNote: "✍️ AI智能极速解析导入"
      };

      // Save to database
      const saveRes = await fetch("/api/wrong-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newWrong)
      });
      const saveResult = await saveRes.json();
      if (saveResult.status === "success" && saveResult.question) {
        setWrongQuestions([saveResult.question, ...wrongQuestions]);
      } else {
        setWrongQuestions([newWrong, ...wrongQuestions]);
      }

      setManualInput("");
      setFileBase64(null);
      setSelectedFile(null);
      setIsAddWrongModalOpen(false);
      triggerToast(`🎉 成功录入1道【${data.subject}】的高价值错题！`);
    } catch (err) {
      console.error(err);
      triggerToast("智能解析失败，提供默认算式。");
    } finally {
      setIsParsing(false);
    }
  };

  // Handler: master/remove a wrong question
  const deleteWrongQuestion = async (id: string) => {
    try {
      await fetch(`/api/wrong-questions/${id}`, { method: "DELETE" });
    } catch (err) {
      console.error("Failed to delete wrong question from server", err);
    }
    setWrongQuestions(wrongQuestions.filter(q => q.id !== id));
    triggerToast("✨ 恭喜斩掉一道错题！功力倍增。");
  };

  // Save student reflection text notes
  const saveReflectionNotes = async (id: string) => {
    try {
      const res = await fetch(`/api/wrong-questions/${id}/note`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: tempNotes })
      });
      const data = await res.json();
      if (data.status === "success" && data.question) {
        setWrongQuestions(wrongQuestions.map(q => q.id === id ? data.question : q));
      } else {
        setWrongQuestions(wrongQuestions.map(q => q.id === id ? { ...q, userNote: tempNotes } : q));
      }
    } catch (err) {
      console.error("Failed to save reflection note", err);
      setWrongQuestions(wrongQuestions.map(q => q.id === id ? { ...q, userNote: tempNotes } : q));
    }
    setEditingNotesId(null);
    triggerToast("心得体会修改成功，复习记忆更深刻！");
  };

  // Quiz Option Selector Handler
  const handleSelectOption = (questionIdx: number, optionIdx: number) => {
    if (isAnswered[questionIdx]) return; // Only answer once per play
    
    setSelectedAnswers({ ...selectedAnswers, [questionIdx]: optionIdx });
    setIsAnswered({ ...isAnswered, [questionIdx]: true });

    const currentQuestion = quizQuestions[questionIdx];
    const isCorrect = optionIdx === currentQuestion.correctIndex;

    if (isCorrect) {
      triggerToast("💡 答对啦！获得 +10 学习积分");
      setSolvedTodayCount(prev => prev + 1);
    } else {
      triggerToast("❌ 答错了，此题已自动同步录入【错题本】！");
      // Append to local wrong questions bank
      const autoWrong: WrongQuestion = {
        id: `auto-${Date.now()}-${questionIdx}`,
        subject: quizSubject,
        question: currentQuestion.question,
        options: currentQuestion.options,
        correctIndex: currentQuestion.correctIndex,
        explanation: currentQuestion.explanation,
        difficulty: "中",
        addedAt: new Date().toISOString(),
        userNote: "❌ 实时答错，自适应同步备忘"
      };

      // Save to database
      fetch("/api/wrong-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(autoWrong)
      })
      .then(res => res.json())
      .then(data => {
        if (data.status === "success" && data.question) {
          setWrongQuestions(prev => [data.question, ...prev]);
        } else {
          setWrongQuestions(prev => [autoWrong, ...prev]);
        }
      })
      .catch(err => {
        console.error("Failed to save wrong question", err);
        setWrongQuestions(prev => [autoWrong, ...prev]);
      });
    }
  };

  // Finish Quiz play handler
  const finishQuizPlay = () => {
    let corrected = 0;
    quizQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) corrected++;
    });
    setQuizScore(corrected);
  };

  // Group wrong questions by Subject for Subject View
  const groupedWrongQuestions = wrongQuestions.reduce<Record<string, WrongQuestion[]>>((acc, curr) => {
    if (!acc[curr.subject]) acc[curr.subject] = [];
    acc[curr.subject].push(curr);
    return acc;
  }, {});

  // Simple clean markdown parser custom renderer
  const renderMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split("\n");
    return lines.map((line, i) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("###")) {
        return <h4 key={i} className="text-lg font-bold text-[#615f51] mt-4 mb-2 border-b border-dashed pb-1">{trimmed.replace("###", "").trim()}</h4>;
      }
      if (trimmed.startsWith("##")) {
        return <h3 key={i} className="text-xl font-bold text-[#1e1c0e] mt-5 mb-2">{trimmed.replace("##", "").trim()}</h3>;
      }
      if (trimmed.startsWith("#")) {
        return <h2 key={i} className="text-2xl font-extrabold text-[#1e1c0e] my-3">{trimmed.replace("#", "").trim()}</h2>;
      }
      if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
        let content = trimmed.substring(1).trim();
        // Match bold **text**
        const boldParts = content.split("**");
        if (boldParts.length >= 3) {
          return (
            <li key={i} className="ml-4 list-disc text-sm text-[#49473f] my-1">
              <strong className="text-[#1e1c0e]">{boldParts[1]}</strong>
              {boldParts.slice(2).join("")}
            </li>
          );
        }
        return <li key={i} className="ml-4 list-disc text-sm text-[#49473f] my-1">{content}</li>;
      }
      // Check for bold replacement in generic text
      const boldParts = trimmed.split("**");
      if (boldParts.length >= 3) {
        return (
          <p key={i} className="text-sm text-[#49473f] leading-relaxed my-2">
            {boldParts[0]}
            <strong className="text-[#1e1c0e]">{boldParts[1]}</strong>
            {boldParts.slice(2).join("")}
          </p>
        );
      }
      return <p key={i} className="text-sm text-[#49473f] leading-relaxed my-1 min-h-[1rem]">{trimmed}</p>;
    });
  };

  // Get total matching question count with current search/filter query
  const filteredWrongQuestions = wrongQuestions.filter(q => {
    const matchesKeyword = searchQuery 
      ? q.question.toLowerCase().includes(searchQuery.toLowerCase()) || q.subject.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    const matchesDifficulty = difficultyFilter === "全部" || q.difficulty === difficultyFilter;
    const matchesSubject = subjectFilter === "全部" || q.subject === subjectFilter;
    return matchesKeyword && matchesDifficulty && matchesSubject;
  });

  return (
    <div className={`min-h-screen bg-[#fafafa] text-[#1e1c0e] font-sans pb-32 selection:bg-[#FAD7A0] transition-colors duration-300 ${eyeCareMode ? "bg-[#faf0d9] sepia-[0.14]" : ""}`}>
      {/* Dynamic Toast System */}
      {toastMessage && (
        <div id="toast-message" className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] bg-[#1e1c0e] text-[#fff9ec] px-5 py-3 rounded-full shadow-lg flex items-center gap-2 animate-bounce transition-all opacity-95 text-sm font-semibold max-w-sm text-center">
          <Sparkles className="w-4 h-4 text-[#FAD7A0] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modern High-Key App Bar */}
      {activeTab !== "wrong-book" && !isQuizMode && !isProfileView && (
        <header className="sticky top-0 z-50 backdrop-blur-md bg-[#fafafa]/95 border-b border-[#eae8e0]/85 px-6 py-4 flex items-center justify-between">
          {/* Header Search Bar input */}
          <div className="relative flex-1 max-w-xs mr-4">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7a776e]" />
            <input 
              type="text" 
              placeholder={activeTab === "quiz" ? "搜索试卷......" : "搜索课程..."} 
              className="w-full bg-white border border-[#cac6bc]/80 focus:border-[#615f51] focus:ring-1 focus:ring-[#615f51] rounded-full h-9 pl-9 pr-10 text-xs font-medium transition-all outline-none placeholder:text-[#7a776e]/60 shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[#615f51] bg-[#f5eed7] hover:bg-[#eae2cc] px-1.5 py-0.5 rounded-full font-semibold transition-colors"
              >
                清除
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Upload Wrong Question Button - Icon Only, only in Quiz tab */}
            {activeTab === "quiz" && (
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="flex items-center justify-center bg-[#615f51] hover:bg-[#1e1c0e] text-[#fff9ec] w-9 h-9 rounded-full transition-all shadow-sm active:scale-95 shrink-0"
                title="上传试卷"
              >
                <Upload className="w-4 h-4" />
              </button>
            )}

            {/* Profile Avatar Widget (Hidden on Quiz page, shown on Home page) */}
            {activeTab !== "quiz" && (
              <img 
                src={userAvatar} 
                alt="Student avatar" 
                onClick={() => {
                  setIsProfileView(true);
                  setActiveProfileSection(null);
                  setEditNameInput(username);
                  setEditAvatarSelected(userAvatar);
                }}
                className="w-10 h-10 rounded-full border-2 border-[#615f51]/40 object-cover shrink-0 cursor-pointer hover:border-[#615f51] hover:scale-105 active:scale-95 transition-all duration-200"
                title="个人中心"
              />
            )}
          </div>
        </header>
      )}

      {/* Main Single Page Layout Router Container */}
      <main className="max-w-2xl mx-auto px-5 py-6">

        {/* ===================================== TAB 1: 梦学 HUB ===================================== */}
        {activeTab === "home" && !isQuizMode && (
          isProfileView ? (
            <div className="space-y-6 fade-in">
              {/* Profile Top Bar */}
              <div className="flex items-center justify-between bg-white border border-[#cac6bc]/20 rounded-2xl px-5 py-3.5 shadow-sm">
                <button 
                  onClick={() => setIsProfileView(false)}
                  className="flex items-center gap-1.5 text-xs font-bold text-[#615f51] hover:text-[#1e1c0e] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>返回梦学主页</span>
                </button>
                <span className="text-xs font-extrabold text-[#1e1c0e]">个人中心</span>
                <span className="w-10"></span> {/* Spacer */}
              </div>

              {/* Avatar + Centered Identification */}
              <section className="bg-white border border-[#cac6bc]/30 rounded-2xl p-6 shadow-sm text-center space-y-3 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#615f51]"></div>
                <div className="relative inline-block">
                  <img 
                    src={userAvatar} 
                    alt="avatar large" 
                    className="w-20 h-20 rounded-full border-4 border-white shadow-md mx-auto object-cover"
                  />
                  <div className="absolute right-0 bottom-0 bg-[#615f51] text-[#fff9ec] p-1 rounded-full shadow border border-white">
                    <User className="w-3 h-3" />
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-extrabold text-[#1e1c0e]">{username}</h3>
                  <div className="flex justify-center items-center gap-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#f5eed7] text-[#615f51] font-bold">
                      大一新生
                    </span>
                    <span className="text-[9px] font-mono text-[#7a776e] tracking-wider">
                      UID: {userUid}
                    </span>
                  </div>
                </div>
              </section>

              {/* Accordion Menu Area */}
              <section className="space-y-2.5">
                {[
                  { id: "edit", title: "编辑资料", icon: User, desc: "修改呢称、快捷头像" },
                  { id: "feedback", title: "建议反馈", icon: MessageSquare, desc: "反馈缺陷，递交试卷共享建议" },
                  { id: "favorites", title: "我的收藏", icon: Star, desc: "精选文件夹，温习知识点" },
                  { id: "downloads", title: "下载中心", icon: Download, desc: "真题离线缓存文档" },
                  { id: "settings", title: "设置", icon: Settings, desc: "配置护眼及智能推送偏好" }
                ].map((item) => {
                  const isExpanded = activeProfileSection === item.id;
                  const IconComp = item.icon;
                  return (
                    <div 
                      key={item.id}
                      className="bg-white border border-[#cac6bc]/20 hover:border-[#615f51]/30 rounded-2xl shadow-sm overflow-hidden transition-all duration-200"
                    >
                      {/* Accordion Trigger Row */}
                      <div 
                        onClick={() => setActiveProfileSection(isExpanded ? null : item.id)}
                        className="flex items-center justify-between p-4 cursor-pointer select-none"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl bg-[#615f51]/5 text-[#615f51]">
                            <IconComp className="w-4 h-4" />
                          </div>
                          <div className="text-left">
                            <h4 className="text-xs font-bold text-[#1e1c0e]">{item.title}</h4>
                            <p className="text-[10px] text-[#7a776e]">{item.desc}</p>
                          </div>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-[#7a776e] transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`} />
                      </div>

                      {/* Expandable Accordion Body */}
                      {isExpanded && (
                        <div className="px-4 pb-4 border-t border-dashed border-[#cac6bc]/20 pt-3 bg-[#fafafa]/50 space-y-3.5 animate-scale-up">
                          {item.id === "edit" && (
                            <div className="space-y-3.5">
                              {/* Edit Text */}
                              <div className="space-y-1">
                                <span className="text-[11px] font-bold text-[#49473f] block">修改呢称</span>
                                <input 
                                  type="text" 
                                  className="w-full text-xs p-2.5 bg-white border border-[#cac6bc] focus:border-[#615f51] rounded-xl outline-none transition-all font-semibold"
                                  value={editNameInput}
                                  onChange={(e) => setEditNameInput(e.target.value)}
                                  placeholder="请输入您的新昵称"
                                />
                              </div>

                              {/* Portrait Choice Selector */}
                              <div className="space-y-1.5">
                                <span className="text-[11px] font-bold text-[#49473f] block">更换快捷头像</span>
                                <div className="flex gap-4 justify-center py-1">
                                  {[
                                    "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150",
                                    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
                                    "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150",
                                    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150",
                                    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150"
                                  ].map((av, index) => (
                                    <div 
                                      key={index} 
                                      onClick={() => setEditAvatarSelected(av)}
                                      className={`relative cursor-pointer rounded-full p-0.5 transition-all w-11 h-11 flex-shrink-0 ${editAvatarSelected === av ? "ring-2 ring-[#615f51] scale-105" : "opacity-70 hover:opacity-100"}`}
                                    >
                                      <img src={av} alt="avatar option" className="w-full h-full rounded-full object-cover" />
                                      {editAvatarSelected === av && (
                                        <span className="absolute -top-0.5 -right-0.5 bg-[#615f51] text-white rounded-full p-0.5 text-[8px] flex items-center justify-center w-4 h-4 shadow-sm border border-white">
                                          <Check className="w-2.5 h-2.5" />
                                        </span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Button row */}
                              <div className="flex gap-2 justify-end">
                                <button 
                                  onClick={() => {
                                    if (!editNameInput.trim()) {
                                      triggerToast("呢称绝不能为空的哦！");
                                      return;
                                    }
                                    setUsername(editNameInput);
                                    setUserAvatar(editAvatarSelected);
                                    triggerToast("✨ 个人中心资料修改已同步！");
                                    setActiveProfileSection(null);
                                  }}
                                  className="px-4 py-1.5 bg-[#615f51] hover:bg-[#1e1c0e] text-white rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer"
                                >
                                  保存快捷修改
                                </button>
                              </div>
                            </div>
                          )}

                          {item.id === "feedback" && (
                            <div className="space-y-3.5">
                              <div className="space-y-1">
                                <span className="text-[11px] font-bold text-[#49473f] block">反馈类型专区</span>
                                <select 
                                  className="w-full text-xs p-2.5 bg-white border border-[#cac6bc] focus:border-[#615f51] rounded-xl outline-none"
                                  value={feedbackCategory}
                                  onChange={(e) => setFeedbackCategory(e.target.value)}
                                >
                                  <option value="系统建议">系统性能建议 / 页面崩溃</option>
                                  <option value="真题试卷共享">试卷共享专区改进建议</option>
                                  <option value="错题纠错诊断">错题本诊断功能校准</option>
                                  <option value="其他产品吐槽">吐槽开发组 / 合作事宜</option>
                                </select>
                              </div>

                              <div className="space-y-1">
                                <span className="text-[11px] font-bold text-[#49473f] block">反馈具体内容</span>
                                <textarea
                                  placeholder="反馈你的具体问题，梦学开发团队教委会教研组将在24小时内极速审查解决......"
                                  className="w-full text-xs p-2.5 bg-white border border-[#cac6bc] focus:border-[#615f51] rounded-xl h-24 outline-none resize-none placeholder:text-[#7a776e]/50 font-medium"
                                  value={feedbackContent}
                                  onChange={(e) => setFeedbackContent(e.target.value)}
                                />
                              </div>

                              <div className="flex justify-end">
                                <button
                                  onClick={async () => {
                                    if (!feedbackContent.trim()) {
                                      triggerToast("请先在输入框填入您的反馈说明！");
                                      return;
                                    }
                                    setIsSubmittingFeedback(true);
                                    try {
                                      await fetch("/api/feedback", {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({
                                          category: feedbackCategory,
                                          content: feedbackContent.trim()
                                        })
                                      });
                                    } catch (err) {
                                      console.error("Failed to submit feedback", err);
                                    } finally {
                                      setIsSubmittingFeedback(false);
                                      setFeedbackContent("");
                                      triggerToast("🎉 反馈提交成功！倾听的声音已在飞往教研组后台。");
                                      setActiveProfileSection(null);
                                    }
                                  }}
                                  disabled={isSubmittingFeedback}
                                  className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-all active:scale-95 disabled:bg-neutral-400 flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  {isSubmittingFeedback ? "正在提交中..." : "提报至教研组"}
                                </button>
                              </div>
                            </div>
                          )}

                          {item.id === "favorites" && (
                            <div className="space-y-2">
                              {starredCourses.length === 0 ? (
                                <div className="py-4 text-center text-[10px] text-[#7a776e]">
                                  你在平台尚未保留任何课程文件夹，在主页尽情浏览。
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  {starredCourses.map(course => (
                                    <div key={course.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#cac6bc]/15">
                                      <div className="space-y-0.5 flex-1 min-w-0 pr-2">
                                        <h5 className="text-[11px] font-bold text-[#1e1c0e] truncate">{course.title}</h5>
                                        <p className="text-[9px] text-[#49473f] truncate">{course.desc}</p>
                                        <div className="w-20 bg-[#f5eed7] h-1 rounded-full overflow-hidden mt-1">
                                          <div className="bg-[#615f51] h-full" style={{ width: `${course.progress}%` }}></div>
                                        </div>
                                      </div>
                                      <button 
                                        onClick={() => {
                                          setStarredCourses(prev => prev.filter(c => c.id !== course.id));
                                          triggerToast("💔 已移除该收藏内容！");
                                        }}
                                        className="text-[10px] text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2 py-1 rounded-lg font-bold transition-all shrink-0 active:scale-95 cursor-pointer"
                                      >
                                        取消收藏
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}

                          {item.id === "downloads" && (
                            <div className="space-y-2">
                              {downloadedPapers.length === 0 ? (
                                <div className="py-4 text-center text-[10px] text-[#7a776e]">
                                  本地未解析离线真题，可在刷题界面“共享真题专区”点击下载。
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  {downloadedPapers.map(doc => (
                                    <div key={doc.id} className="p-2.5 rounded-xl bg-white border border-[#cac6bc]/15 flex items-center justify-between">
                                      <div className="space-y-0.5 flex-1 min-w-0 pr-2">
                                        <h5 className="text-[11px] font-bold text-[#1e1c0e] truncate">📄 {doc.title}</h5>
                                        <p className="text-[9px] text-[#7a776e]">
                                          文件大小: {doc.size} · 已成功缓存离线端 · {doc.time}
                                        </p>
                                      </div>
                                      <button
                                        onClick={() => {
                                          triggerToast(`📖 本地离线引擎正在解析 PDF 《${doc.title}》...`);
                                          setTimeout(() => {
                                            triggerToast(`✨ 打开文档成功！可在手机中进行模拟自测`);
                                          }, 1000);
                                        }}
                                        className="px-2.5 py-1 text-[10px] bg-[#615f51] hover:bg-[#1e1c0e] text-white rounded-lg font-bold transition-all active:scale-95 shrink-0 cursor-pointer"
                                      >
                                        极速阅读
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}

                          {item.id === "settings" && (
                            <div className="space-y-3 pt-1">
                              {/* Toggle 1 */}
                              <div className="flex items-center justify-between p-1">
                                <div className="space-y-0.5">
                                  <span className="text-[11px] font-bold text-[#1e1c0e] block">护眼舒目模式 (墨水屏拟色)</span>
                                  <span className="text-[9px] text-[#7a776e]">开启全屏色温反色微黄，呵护深夜自修的同学</span>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                  <input 
                                    type="checkbox" 
                                    className="sr-only peer" 
                                    checked={eyeCareMode} 
                                    onChange={() => {
                                      setEyeCareMode(!eyeCareMode);
                                      triggerToast(!eyeCareMode ? "🌙 护眼舒目暖膜已启动" : "☀️ 回到高对比冷白色度模式");
                                    }} 
                                  />
                                  <div className="w-9 h-5 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#615f51]"></div>
                                </label>
                              </div>

                              {/* Toggle 2 */}
                              <div className="flex items-center justify-between p-1 border-t border-dashed border-[#cac6bc]/20 pt-2.5">
                                <div className="space-y-0.5">
                                  <span className="text-[11px] font-bold text-[#1e1c0e] block">无缝 WiFi 缓存真题</span>
                                  <span className="text-[9px] text-[#7a776e]">云端有同学发卷后立即静默备份，免除流量消耗</span>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                  <input 
                                    type="checkbox" 
                                    className="sr-only peer" 
                                    checked={autoDownloadWifi} 
                                    onChange={() => setAutoDownloadWifi(!autoDownloadWifi)} 
                                  />
                                  <div className="w-9 h-5 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#615f51]"></div>
                                </label>
                              </div>

                              {/* Toggle 3 */}
                              <div className="flex items-center justify-between p-1 border-t border-dashed border-[#cac6bc]/20 pt-2.5">
                                <div className="space-y-0.5">
                                  <span className="text-[11px] font-bold text-[#1e1c0e] block">AI 答错瞬时纠察通知</span>
                                  <span className="text-[9px] text-[#7a776e]">一旦本校同学共享某考纲真题，实时推送通知</span>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                  <input 
                                    type="checkbox" 
                                    className="sr-only peer" 
                                    checked={instantNotify} 
                                    onChange={() => setInstantNotify(!instantNotify)} 
                                  />
                                  <div className="w-9 h-5 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#615f51]"></div>
                                </label>
                              </div>

                              <div className="bg-[#fafafa] p-3 rounded-xl border border-[#cac6bc]/20 text-[10px] text-[#7a776e] leading-relaxed">
                                <strong className="text-[#1e1c0e]">关于 梦学 2.5 说明</strong><br />
                                梦学致力于建立无痛、零干扰的高校考研和课程自学共享网络。所有真题 and 错题均通过智慧云端加密和 Gemini 标准解析系统共享同步，互助成就未来。
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>
            </div>
          ) : (
            <div className="space-y-6 fade-in">
            


            {/* Featured Columns Carousel */}
            <section>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-bold text-[#1e1c0e] tracking-tight uppercase flex items-center gap-1.5">
                  <span className="w-1 h-3.5 bg-[#615f51] rounded-full inline-block"></span>
                  精选推荐
                </h3>
                <span className="text-xs text-[#615f51] font-semibold hover:underline cursor-pointer">
                  查看更多
                </span>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar scroll-smooth snap-x">
                {courses.map((course, idx) => (
                  <div 
                    key={idx} 
                    className="min-w-[280px] snap-center bg-white rounded-2xl overflow-hidden card-shadow border border-[#cac6bc]/35 flex-shrink-0"
                  >
                    <div className="h-40 bg-[#fbf3dd] relative">
                      <img 
                        src={course.imageUrl} 
                        alt={course.title} 
                        className="w-full h-full object-cover"
                      />
                      {course.heat && (
                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full shadow-sm">
                          <span className="text-[10px] font-bold text-[#615f51]">
                            🔥 热度 {course.heat}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h4 className="font-bold text-sm text-[#1e1c0e] mb-1 leading-snug">
                        {course.title}
                      </h4>
                      <p className="text-xs text-[#49473f] line-clamp-1 mb-3">
                        {course.desc}
                      </p>
                      
                      {/* Course progress indicator */}
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-[#f5eed7] rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-[#615f51] rounded-full transition-all duration-500" 
                            style={{ width: `${course.progress}%` }}
                          ></div>
                        </div>
                        <span className="text-[11px] font-semibold text-[#615f51]">
                          {course.progress}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Asymmetric Educational Areas Grid */}
            <section>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-bold text-[#1e1c0e] tracking-tight uppercase flex items-center gap-1.5">
                  <span className="w-1 h-3.5 bg-[#615f51] rounded-full inline-block"></span>
                  学习领域类别
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div 
                  onClick={() => startCustomQuiz("高等数学", "期末冲刺")}
                  className="bg-[#fef9e7] p-5 rounded-2xl flex flex-col justify-between h-32 border border-[#cac6bc]/20 active:scale-95 transition-transform cursor-pointer hover:shadow-md"
                >
                  <Bolt className="w-8 h-8 text-[#615f51]" />
                  <span className="font-bold text-sm text-[#615f51]">数学与高等函数</span>
                </div>
                
                <div className="grid grid-rows-2 gap-2">
                  <div 
                    onClick={() => startCustomQuiz("中国古代文学", "同步练习")}
                    className="bg-[#fff8f3] px-4 py-2 rounded-xl flex items-center justify-between active:scale-95 transition-transform cursor-pointer border border-[#cac6bc]/15"
                  >
                    <span className="text-xs font-bold text-[#745a2e]">古代文学</span>
                    <BookOpen className="w-4 h-4 text-[#745a2e]" />
                  </div>
                  <div 
                    onClick={() => startCustomQuiz("大学物理", "模拟模考")}
                    className="bg-[#efe8d2] px-4 py-2 rounded-xl flex items-center justify-between active:scale-95 transition-transform cursor-pointer border border-[#cac6bc]/15"
                  >
                    <span className="text-xs font-bold text-[#1e1c0e]">物理学艺术</span>
                    <Award className="w-4 h-4 text-[#615f51]" />
                  </div>
                </div>

                <div 
                  onClick={() => startCustomQuiz("工科综合", "历年真题")}
                  className="bg-[#f5eed7] px-4 py-4 rounded-xl flex items-center gap-3 col-span-2 active:scale-95 transition-transform cursor-pointer border border-[#cac6bc]/10"
                >
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#615f51] shadow-sm">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-[#1e1c0e]">自然科学与深海工程理论探索</span>
                </div>
              </div>
            </section>

            {/* Continuous Learning Progress list */}
            <section className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-[#1e1c0e] tracking-tight uppercase flex items-center gap-1.5">
                  <span className="w-1 h-3.5 bg-[#615f51] rounded-full inline-block"></span>
                  继续学习
                </h3>
              </div>

              <div className="space-y-3">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#cac6bc]/30 flex gap-4 hover:shadow-md transition-all">
                  <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#f5eed7]">
                    <img 
                      src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=150" 
                      alt="Course placeholder" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col justify-between flex-1 py-0.5">
                    <div>
                      <h4 className="font-bold text-xs text-[#1e1c0e] line-clamp-1">现代网页设计实战与交互精粹</h4>
                      <p className="text-[10px] text-[#49473f] mt-0.5">第12节：响应式网格布局基础</p>
                    </div>
                    <div>
                      <div className="w-full h-1 bg-[#f5eed7] rounded-full overflow-hidden mb-1">
                        <div className="h-full bg-[#615f51] w-[85%] rounded-full"></div>
                      </div>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-[#49473f] font-semibold">进度 85%</span>
                        <button className="text-[#615f51] font-bold flex items-center gap-0.5 hover:underline">
                          继续 <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#cac6bc]/30 flex gap-4 hover:shadow-md transition-all">
                  <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#f5eed7]">
                    <img 
                      src="https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&q=80&w=150" 
                      alt="Course placeholder" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col justify-between flex-1 py-0.5">
                    <div>
                      <h4 className="font-bold text-xs text-[#1e1c0e] line-clamp-1">认知心理学基础：学会深度自省</h4>
                      <p className="text-[10px] text-[#49473f] mt-0.5">第3节：记忆编码与分布式学习原理</p>
                    </div>
                    <div>
                      <div className="w-full h-1 bg-[#f5eed7] rounded-full overflow-hidden mb-1">
                        <div className="h-full bg-[#615f51] w-[40%] rounded-full"></div>
                      </div>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-[#49473f] font-semibold">进度 40%</span>
                        <button className="text-[#615f51] font-bold flex items-center gap-0.5 hover:underline">
                          继续 <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
          )
        )}

        {/* ===================================== TAB 2: 刷题 CENTER ===================================== */}
        {activeTab === "quiz" && !isQuizMode && (
          <div className="space-y-6 fade-in">
            {/* Daily Knowledge Challenge banner Widget */}
            <section className="bg-white border border-[#cac6bc]/30 rounded-2xl p-5 shadow-sm relative overflow-hidden">
              <div className="relative z-10 flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="bg-[#ffdeaa] text-[#474741] px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase">
                    每日挑战
                  </span>
                  <span className="text-[#49473f] text-xs font-semibold">已连续学习坚守 {streakDays} 天</span>
                </div>
                <h2 className="text-xl font-bold text-[#1e1c0e] mt-2">今日知识巅峰赛</h2>
                <p className="text-xs text-[#49473f] mb-3 leading-relaxed">
                  挑战 10 道全网高频真题，极速强化脑力模型，赢取学习勋章与成长双倍积点。
                </p>
                <button 
                  onClick={() => startCustomQuiz("高等数学", "每日挑战")}
                  className="bg-[#FAD7A0] hover:bg-[#FAD7A0]/90 text-[#1e1c0e] font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-sm w-full text-sm"
                >
                  <Bolt className="w-4 h-4 fill-current" />
                  立即挑战
                </button>
              </div>

              {/* High-Key subtle background trophy medal silhouette asset decoration */}
              <div className="absolute right-0 bottom-[-16px] text-[#745a2e]/5 pointer-events-none">
                <Award className="w-40 h-40" />
              </div>
            </section>

            {/* Custom Interactive Generator Workspace */}
            <section className="bg-white border border-[#cac6bc]/30 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="border-b border-dashed border-[#cac6bc]/30 pb-2">
                <h3 className="text-sm font-bold text-[#1e1c0e] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#615f51]" />
                  典型考纲自测模拟系统
                </h3>
                <p className="text-[11px] text-[#49473f]">
                  组装各学科典型仿真与历年高频大纲真题，一键快速生成自测练习卷。
                </p>
              </div>

              {/* Selection Grids */}
              <div className="space-y-3">
                {/* Selector 1: Subject */}
                <div>
                  <label className="text-[11px] font-bold text-[#49473f] block mb-1">选择目标科目</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {["高等数学", "大学物理", "考研英语", "中国近代史"].map((subj) => (
                      <button
                        key={subj}
                        onClick={() => setQuizSubject(subj)}
                        className={`py-2 px-3 text-xs w-full font-semibold rounded-xl border transition-all ${
                          quizSubject === subj 
                            ? "bg-[#615f51] text-white border-transparent" 
                            : "bg-[#fff9ec]/60 text-[#49473f] border-[#cac6bc]/60 hover:bg-[#fff9ec]"
                        }`}
                      >
                        {subj}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Selector 2: Category Type */}
                <div>
                  <label className="text-[11px] font-bold text-[#49473f] block mb-1">训练场景分类</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {["期末冲刺", "模拟模考", "历年真题", "同步练习"].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setQuizCategory(cat)}
                        className={`py-2 px-3 text-xs w-full font-semibold rounded-xl border transition-all ${
                          quizCategory === cat 
                            ? "bg-[#615f51] text-white border-transparent" 
                            : "bg-[#fff9ec]/60 text-[#49473f] border-[#cac6bc]/60 hover:bg-[#fff9ec]"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => startCustomQuiz(quizSubject, quizCategory)}
                className="w-full py-3 bg-[#615f51] hover:bg-[#1e1c0e] text-[#fff9ec] text-xs font-bold rounded-xl transition-all active:scale-98 tracking-wider uppercase shadow-md flex items-center justify-center gap-1.5"
              >
                生成本次 【${quizSubject}·${quizCategory}】 精选小卷
              </button>
            </section>

            {/* Live Progress stats banner from current session (Asymmetric Bento Block) */}
            <section className="space-y-3">
              <h3 className="text-sm font-bold text-[#1e1c0e] tracking-tight uppercase flex items-center gap-1.5">
                <span className="w-1 h-3.5 bg-[#615f51] rounded-full inline-block"></span>
                今日刷题进度
              </h3>
              <div className="bg-white rounded-2xl p-5 border border-[#cac6bc]/40 space-y-4">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[11px] text-[#49473f] font-semibold uppercase">今日已刷</p>
                    <h4 className="text-3xl font-extrabold text-[#1e1c0e] mt-1 flex items-baseline gap-1">
                      {solvedTodayCount} <span className="text-xs text-[#49473f] font-medium">道题目</span>
                    </h4>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-[#49473f] font-semibold uppercase">计划完成率</p>
                    <h4 className="text-sm font-bold text-[#615f51] mt-1">
                      {Math.min(100, Math.round((solvedTodayCount / 50) * 100))}%
                    </h4>
                  </div>
                </div>

                <div className="w-full h-2 bg-[#f5eed7] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#FAD7A0] rounded-full transition-all duration-300" 
                    style={{ width: `${Math.min(100, (solvedTodayCount / 50) * 100)}%` }}
                  ></div>
                </div>

                {/* Sub statistics card deck */}
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#cac6bc]/20">
                  <div className="text-center">
                    <p className="text-[10px] text-[#49473f] font-medium">练习准确率</p>
                    <p className="font-bold text-sm text-[#1e1c0e]">92%</p>
                  </div>
                  <div className="text-center border-x border-[#cac6bc]/30">
                    <p className="text-[10px] text-[#49473f] font-medium">答题计时</p>
                    <p className="font-bold text-sm text-[#1e1c0e]">{studyTimeToday} min</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] text-[#49473f] font-medium">全校排名</p>
                    <p className="font-bold text-sm text-[#615f51]">Top 5%</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Cloud Shared Test Papers Download Area */}
            <section className="bg-white border border-[#cac6bc]/30 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="border-b border-dashed border-[#cac6bc]/30 pb-2.5 flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-bold text-[#1e1c0e] flex items-center gap-2">
                    <BookMarked className="w-4 h-4 text-[#615f51]" />
                    云端共享真题下载专区
                  </h3>
                  <p className="text-[11px] text-[#49473f]">
                    用户自发上传的最真实考试原题、统考仿真卷与复习材料，一键免费无限下载
                  </p>
                </div>
                <button
                  onClick={() => setIsUploadModalOpen(true)}
                  className="px-3 py-1.5 bg-[#615f51] hover:bg-[#1e1c0e] text-white rounded-full text-[10px] font-bold transition-all active:scale-95 shrink-0"
                >
                  + 我要上传
                </button>
              </div>

              {/* List of Papers */}
              {loadingPapers ? (
                <div className="py-8 text-center text-xs text-[#7a776e]">正在链接云端共享资料库...</div>
              ) : examPapers.filter(p => !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.subject.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 ? (
                <div className="py-8 text-center text-xs text-[#7a776e]">暂无匹配的共享试卷，换个关键词搜一搜吧！</div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {examPapers
                    .filter(p => !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.subject.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((paper) => (
                      <div 
                        key={paper.id} 
                        className="flex items-center justify-between p-3 rounded-xl border border-[#cac6bc]/20 hover:border-[#615f51]/40 bg-[#fafafa]/50 transition-all hover:bg-[#fafafa]"
                      >
                      <div className="space-y-1 pr-3 flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="bg-[#615f51]/10 text-[#615f51] px-1.5 py-0.5 rounded text-[9px] font-bold">
                            {paper.subject}
                          </span>
                          <span className="text-[10px] text-[#7a776e]">
                            by <strong className="text-[#49473f]">{paper.uploader}</strong> · {paper.uploadTime}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-[#1e1c0e] truncate cursor-pointer" title={paper.title}>
                          📄 {paper.title}
                        </h4>
                        <p className="text-[9px] text-[#7a776e]">
                          文档大小: {paper.fileSize} · 已被下载: <strong className="text-[#615f51]">{paper.downloads}</strong> 次
                        </p>
                      </div>
                      <button
                        onClick={() => handleDownloadPaper(paper.id, paper.title)}
                        className="flex items-center gap-1 bg-[#f5eed7] hover:bg-[#eae2cc] text-[#1e1c0e] px-2.5 py-1.5 rounded-lg text-[10px] font-extrabold transition-all shrink-0 cursor-pointer active:scale-95"
                      >
                        <Clock className="w-3 h-3 text-[#615f51]" />
                        <span>下载</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ===================================== ACTIVE QUIZ SCREEN overlay or inline panel ===================================== */}
        {isQuizMode && (
          <div className="bg-white border border-[#cac6bc]/40 rounded-2xl p-5 shadow-md space-y-6 fade-in">
            
            {/* Play Mode Header */}
            <div className="flex items-center justify-between border-b pb-3 border-dashed border-[#cac6bc]/30">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsQuizMode(false)}
                  className="p-1.5 hover:bg-[#fff9ec] rounded-full text-[#615f51] hover:text-[#1e1c0e] transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h3 className="text-xs font-bold text-[#615f51] uppercase tracking-wide">
                    {quizSubject} · {quizCategory}
                  </h3>
                  <p className="text-[10px] text-[#49473f] font-medium">
                    {loadingQuiz ? "⏳ 正在构建最新真题考点..." : `正在解答：第 ${currentQuestionIndex + 1} / ${quizQuestions.length} 题`}
                  </p>
                </div>
              </div>

              {/* Learning Tips Button */}
              <span className="text-[11px] font-bold text-[#745a2e] bg-[#ffdeaa]/50 hover:bg-[#ffdeaa] px-2.5 py-1 rounded-full cursor-pointer flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" />
                考法速览
              </span>
            </div>

            {/* Loader */}
            {loadingQuiz ? (
              <div className="py-20 flex flex-col items-center justify-center space-y-3">
                <div className="w-8 h-8 rounded-full border-4 border-[#615f51]/20 border-t-[#615f51] animate-spin"></div>
                <p className="text-xs font-bold text-[#49473f]">
                  📚 正在从典型考纲题库中抽取试题...
                </p>
                <p className="text-[10px] text-[#7a776e]">
                  这只需一瞬间，系统正在拼装试卷选项和全套原理解析。
                </p>
              </div>
            ) : (
              <div>
                {quizQuestions.length > 0 ? (
                  <div className="space-y-6">
                    
                    {/* Progress Slider */}
                    <div className="w-full h-1 bg-[#f5eed7] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#615f51] transition-all duration-300"
                        style={{ width: `${((currentQuestionIndex + 1) / quizQuestions.length) * 100}%` }}
                      ></div>
                    </div>

                    {/* Question Statement rendered beautifully */}
                    <div className="bg-[#fef9e7]/70 p-4 rounded-xl border border-[#cac6bc]/20">
                      <p className="text-sm text-[#1e1c0e] font-bold leading-relaxed">
                        {quizQuestions[currentQuestionIndex].question}
                      </p>
                    </div>

                    {/* Options list */}
                    <div className="space-y-2">
                      {quizQuestions[currentQuestionIndex].options.map((opt, oIdx) => {
                        const isSelected = selectedAnswers[currentQuestionIndex] === oIdx;
                        const isCorrect = oIdx === quizQuestions[currentQuestionIndex].correctIndex;
                        const hasAnswered = isAnswered[currentQuestionIndex];

                        let optionStyle = "bg-white border-[#cac6bc]/70 hover:bg-[#fff9ec]/40 text-[#1e1c0e]";
                        let iconNode = null;

                        if (hasAnswered) {
                          if (isCorrect) {
                            optionStyle = "bg-green-50 border-green-500 text-green-700 font-bold";
                            iconNode = <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />;
                          } else if (isSelected) {
                            optionStyle = "bg-red-50 border-red-400 text-red-700";
                            iconNode = <XCircle className="w-4 h-4 text-red-600 shrink-0" />;
                          } else {
                            optionStyle = "opacity-50 bg-white border-[#cac6bc]/30 text-[#49473f]";
                          }
                        } else {
                          if (isSelected) {
                            optionStyle = "bg-[#fef9e7] border-[#615f51] text-[#1e1c0e] font-bold";
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            onClick={() => handleSelectOption(currentQuestionIndex, oIdx)}
                            className={`w-full p-4 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-3 transition-all ${optionStyle}`}
                            disabled={hasAnswered}
                          >
                            <span className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-lg bg-[#f5eed7] flex items-center justify-center text-[10px] font-bold text-[#615f51] uppercase shrink-0">
                                {String.fromCharCode(65 + oIdx)}
                              </span>
                              <span>{opt}</span>
                            </span>
                            {iconNode}
                          </button>
                        );
                      })}
                    </div>

                    {/* Detailed Explanation Area shown instantly when answered */}
                    {isAnswered[currentQuestionIndex] && (
                      <div className="p-4 bg-amber-50/50 rounded-xl border border-[#ffdeaa] space-y-1 animate-fade-in">
                        <span className="text-[10px] font-bold text-[#745a2e] block uppercase tracking-wider">
                          📚 考点解析与思考心得：
                        </span>
                        <p className="text-xs text-[#49473f] leading-relaxed">
                          {quizQuestions[currentQuestionIndex].explanation}
                        </p>
                      </div>
                    )}

                    {/* Question navigation footer */}
                    <div className="flex justify-between items-center pt-4 border-t border-[#f5eed7]">
                      <button
                        onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                        className="py-1.5 px-3 rounded-lg border text-xs text-[#615f51] hover:bg-[#fff9ec]"
                        disabled={currentQuestionIndex === 0}
                      >
                        上一题
                      </button>

                      {currentQuestionIndex < quizQuestions.length - 1 ? (
                        <button
                          onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                          className="py-1.5 px-4 rounded-lg bg-[#615f51] text-white font-semibold text-xs"
                          disabled={!isAnswered[currentQuestionIndex]}
                        >
                          下一题
                        </button>
                      ) : (
                        <button
                          onClick={finishQuizPlay}
                          className="py-1.5 px-5 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold text-xs"
                          disabled={!isAnswered[currentQuestionIndex] || quizScore !== null}
                        >
                          提交答卷
                        </button>
                      )}
                    </div>

                    {/* Test Results Card Summary */}
                    {quizScore !== null && (
                      <div className="bg-white border-2 border-[#FAD7A0] p-6 rounded-2xl text-center space-y-4 animate-scale-up">
                        <Award className="w-12 h-12 mx-auto text-[#745a2e] animate-bounce" />
                        <div>
                          <h4 className="text-lg font-bold text-[#1e1c0e] mb-1">本次测验已顺利交卷！</h4>
                          <p className="text-xs text-[#49473f]">
                            得分： <strong className="text-xl text-[#615f51]">{quizScore} / {quizQuestions.length}</strong>
                          </p>
                          <p className="text-[10px] text-[#7a776e] mt-1">
                            任何答错的题目均已自动汇入系统【错题本】，点击底部第3选项卡随时温故复读。
                          </p>
                        </div>
                        <div className="flex gap-2 max-w-xs mx-auto">
                          <button
                            onClick={() => {
                              setIsQuizMode(false);
                              setActiveTab("wrong-book");
                            }}
                            className="flex-1 py-2 rounded-xl bg-[#615f51] text-white font-bold text-xs"
                          >
                            去看错题本
                          </button>
                          <button
                            onClick={() => startCustomQuiz(quizSubject, quizCategory)}
                            className="flex-1 py-2 rounded-xl border border-[#615f51] text-[#615f51] font-bold text-xs"
                          >
                            再刷一次
                          </button>
                        </div>
                      </div>
                    )}

                  </div>
                ) : (
                  <div className="text-center py-12 text-[#7a776e]">
                    <p className="text-sm">没有获取到测验题目，请重新出题。</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}


        {/* ===================================== TAB 3: 错题本 WORKSPACE ===================================== */}
        {activeTab === "wrong-book" && !isQuizMode && (
          <div className="space-y-6 fade-in">
            
            {/* Hero Summary Badge Widget */}
            <section className="bg-white border border-[#cac6bc]/30 rounded-2xl p-5 shadow-sm relative overflow-hidden">
              <div className="relative z-10 space-y-3">
                <h2 className="text-xl font-bold text-[#1e1c0e] tracking-tight">错题本极手</h2>
                <p className="text-xs text-[#49473f] max-w-sm leading-relaxed">
                  目前总计收纳了 <strong className="text-lg text-[#615f51]">{wrongQuestions.length}</strong> 道待攻克错题。AI 大脑随时待命为您提炼复归路径。
                </p>
                <div className="flex flex-wrap gap-2">
                  <button 
                    onClick={fetchAiReviewSummary}
                    className="bg-[#FAD7A0] hover:bg-[#FAD7A0]/90 text-[#1e1c0e] px-4 py-2 rounded-full font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5 fill-current" />
                    快速提炼复习 (AI)
                  </button>
                </div>
              </div>

              {/* High key feather deco silhouette */}
              <div className="absolute right-0 bottom-[-16px] text-[#745a2e]/5 pointer-events-none">
                <BookMarked className="w-36 h-36" />
              </div>
            </section>



            {/* Filters / Sort System Controls */}
            <section className="bg-white p-3 border border-[#cac6bc]/30 rounded-2xl flex flex-wrap gap-2 items-center justify-between text-xs font-medium shadow-sm">
              <div className="flex gap-2 items-center">
                <Filter className="w-3.5 h-3.5 text-[#615f51]" />
                <span>快速筛选：</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {/* Subject filter selectors */}
                <select 
                  className="bg-white border border-[#cac6bc]/70 rounded-full px-3 py-1 font-semibold text-[11px] text-[#1e1c0e] focus:outline-none focus:ring-1 focus:ring-[#615f51]"
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                >
                  <option value="全部">所有科目</option>
                  <option value="高等数学">高等数学</option>
                  <option value="大学物理">大学物理</option>
                  <option value="考研英语">考研英语</option>
                  <option value="中国近代史">中国近代史</option>
                </select>

                {/* Difficulty selector */}
                <select 
                  className="bg-white border border-[#cac6bc]/70 rounded-full px-3 py-1 font-semibold text-[11px] text-[#1e1c0e] focus:outline-none focus:ring-1 focus:ring-[#615f51]"
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value)}
                >
                  <option value="全部">所有难度</option>
                  <option value="低">难度: 低</option>
                  <option value="中">难度: 中</option>
                  <option value="高">难度: 高</option>
                </select>
              </div>
            </section>

            {/* Subjects List group View */}
            <section className="space-y-3">
              <h3 className="text-sm font-bold text-[#1e1c0e] tracking-tight uppercase flex items-center gap-1.5">
                <span className="w-1 h-3.5 bg-[#615f51] rounded-full inline-block"></span>
                按模块复习
              </h3>

              <div className="space-y-3">
                {Object.keys(groupedWrongQuestions).map((subject, sIdx) => {
                  const items = groupedWrongQuestions[subject];
                  // If subject filter is specified, check compatibility
                  if (subjectFilter !== "全部" && subjectFilter !== subject) return null;
                  
                  const isExpanded = expandedSubject === subject;

                  return (
                    <div 
                      key={sIdx}
                      className="bg-white rounded-2xl border border-[#cac6bc]/30 overflow-hidden card-shadow"
                    >
                      {/* Accordion trigger panel */}
                      <button
                        onClick={() => setExpandedSubject(isExpanded ? null : subject)}
                        className="w-full p-4 flex items-center justify-between hover:bg-[#fff9ec]/20 transition-all text-left outline-none"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#f5eed7] flex items-center justify-center text-[#615f51]">
                            <BookOpen className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-[#1e1c0e]">{subject}</h4>
                            <p className="text-[10px] text-[#49473f] font-semibold">
                              共有 {items.length} 道错案待复审 • 核心掌握度评估
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-[#615f51] font-bold">
                            {isExpanded ? "收起" : "展开"}
                          </span>
                          <ChevronDown className={`w-4 h-4 text-[#615f51] transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                        </div>
                      </button>

                      {/* Accordion Content detail lists */}
                      {isExpanded && (
                        <div className="border-t border-dashed border-[#cac6bc]/30 p-4 space-y-4 bg-[#fef9e7]/10 animate-fade-in">
                          {items.length === 0 ? (
                            <p className="text-center py-6 text-xs text-[#7a776e]">
                              恭喜！本模块没有任何历史错题留存。
                            </p>
                          ) : (
                            items.map((q) => {
                              // Filter inner items if matches filtering states
                              const matchesDifficulty = difficultyFilter === "全部" || q.difficulty === difficultyFilter;
                              if (!matchesDifficulty) return null;

                              return (
                                <div 
                                  key={q.id}
                                  className="bg-white p-4 rounded-xl border border-[#cac6bc]/25 shadow-sm space-y-3 relative group"
                                >
                                  {/* Difficulty level Tag */}
                                  <div className="flex justify-between items-center text-[10px]">
                                    <span className={`px-2 py-0.5 rounded-full font-bold ${
                                      q.difficulty === "高" 
                                        ? "bg-red-50 text-red-700 border border-red-200" 
                                        : q.difficulty === "中" 
                                          ? "bg-orange-50 text-orange-700 border border-orange-200" 
                                          : "bg-green-50 text-green-700 border border-green-200"
                                    }`}>
                                      难度: {q.difficulty}
                                    </span>
                                    <span className="text-[#7a776e] font-semibold">
                                      同步于 {new Date(q.addedAt).toLocaleDateString()}
                                    </span>
                                  </div>

                                  {/* Question content */}
                                  <p className="text-xs text-[#1e1c0e] font-bold leading-relaxed pt-1">
                                    {q.question}
                                  </p>

                                  {/* Right choices indicator overview */}
                                  <div className="bg-[#fff9ec]/60 p-2.5 rounded-lg text-[11px] space-y-1">
                                    <span className="font-bold text-[#745a2e] block">标准答案选项：</span>
                                    <p className="text-[#1e1c0e] font-semibold">
                                      选项 {String.fromCharCode(65 + q.correctIndex)}: {q.options[q.correctIndex]}
                                    </p>
                                  </div>

                                  {/* Teacher analysis */}
                                  <div className="text-[11px] text-[#49473f] bg-slate-55 bg-[#f5eed7]/50 p-2.5 rounded-lg leading-relaxed">
                                    <strong className="text-[#1e1c0e] block">💡 考点复盘要隘：</strong>
                                    {q.explanation}
                                  </div>

                                  {/* Dynamic User Reflection/Note section */}
                                  <div className="pt-2 border-t border-dashed border-[#cac6bc]/20 flex flex-col gap-1.5">
                                    {editingNotesId === q.id ? (
                                      <div className="space-y-1">
                                        <textarea
                                          value={tempNotes}
                                          onChange={(e) => setTempNotes(e.target.value)}
                                          className="w-full text-xs p-2 bg-white border border-[#cac6bc] focus:ring-1 focus:ring-[#615f51] rounded-lg outline-none"
                                          placeholder="在此记录失误原因，如‘概念模糊’、‘计算失误’等..."
                                        />
                                        <div className="flex gap-2 justify-end">
                                          <button 
                                            onClick={() => setEditingNotesId(null)}
                                            className="px-2 py-1 border rounded text-[10px] text-[#49473f]"
                                          >
                                            取消
                                          </button>
                                          <button 
                                            onClick={() => saveReflectionNotes(q.id)}
                                            className="px-2.5 py-1 bg-[#615f51] hover:bg-[#1e1c0e] text-white rounded text-[10px] font-bold"
                                          >
                                            保存心得
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="flex justify-between items-center text-[10px]">
                                        <span className="text-[#745a2e]/95 italic font-medium">
                                          {q.userNote ? `✍️ 核心错因: ${q.userNote}` : "📝 暂无复习心得，建议立即记录"}
                                        </span>
                                        <button 
                                          onClick={() => {
                                            setEditingNotesId(q.id);
                                            setTempNotes(q.userNote || "");
                                          }}
                                          className="text-[#615f51] font-semibold hover:underline"
                                        >
                                          修改心得 / 剖析错因
                                        </button>
                                      </div>
                                    )}
                                  </div>

                                  {/* Clear / Solve Mastered question completely button */}
                                  <div className="pt-2 flex justify-end">
                                    <button
                                      onClick={() => deleteWrongQuestion(q.id)}
                                      className="text-[10px] font-bold text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-2 py-1 rounded-lg flex items-center gap-1 transition-colors outline-none"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      已完全掌握，一键斩掉本题
                                    </button>
                                  </div>

                                </div>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* General Bento Stats grid */}
            <section className="grid grid-cols-2 gap-3">
              <div className="bg-[#f3f3f3] p-4 rounded-2xl flex flex-col justify-between aspect-square">
                <TrendingUp className="w-6 h-6 text-[#1e1c0e]" />
                <div>
                  <div className="text-2xl font-extrabold text-[#1e1c0e]">85%</div>
                  <div className="text-[11px] text-[#49473f] font-medium">综合订正率与吸收周期</div>
                </div>
              </div>
              
              <div className="bg-[#efe8d2] p-4 rounded-2xl flex flex-col justify-between aspect-square">
                <Clock className="w-6 h-6 text-[#615f51]" />
                <div>
                  <div className="text-2xl font-extrabold text-[#1e1c0e]">12h</div>
                  <div className="text-[11px] text-[#49473f] font-medium">本月累计错题攻坚复习时长</div>
                </div>
              </div>
            </section>

          </div>
        )}

      </main>

      {/* ===================================== MODAL OVERLAY: AI REVIEW SUMMARY INSIGHTS ===================================== */}
      {isReviewOpen && (
        <div className="fixed inset-0 bg-black/60 z-[200] backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white border-2 border-[#FAD7A0] rounded-[2rem] w-full max-w-lg p-6 max-h-[85vh] overflow-y-auto card-shadow space-y-4 animate-scale-up">
            
            <div className="flex justify-between items-start border-b border-dashed border-[#cac6bc]/50 pb-3">
              <div>
                <h3 className="text-md font-extrabold text-[#1e1c0e] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#745a2e] fill-current" />
                  AI 智能高分提炼复习卡
                </h3>
                <p className="text-[10px] text-[#49473f]">
                  由 Gemini 3.5 智能阅读并聚合分析当前所有高频错案后极速生成。
                </p>
              </div>
              <button 
                onClick={() => setIsReviewOpen(false)}
                className="text-xs text-[#615f51] hover:text-[#1e1c0e] bg-[#f5eed7] hover:bg-[#eae2cc] px-2.5 py-1 rounded-full font-bold outline-none"
              >
                关闭
              </button>
            </div>

            {reviewLoading ? (
              <div className="py-20 flex flex-col items-center justify-center space-y-3">
                <div className="w-8 h-8 rounded-full border-4 border-[#745a2e]/20 border-t-[#745a2e] animate-spin"></div>
                <p className="text-xs font-bold text-[#49473f]">
                  正在阅读并精析您目前拥有的 {wrongQuestions.length} 道错题...
                </p>
                <p className="text-[10px] text-[#7a776e]">
                  融合极限公式、复摆动力学模型及英语长难句高精解构...
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* Visual fast keyPoints cards list */}
                {aiReviewSummary?.keyPoints && aiReviewSummary.keyPoints.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-[#745a2e] uppercase block tracking-wider">
                      🎯 一针见血防错卡片
                    </span>
                    <div className="grid grid-cols-1 gap-2">
                      {aiReviewSummary.keyPoints.map((kp, idx) => (
                        <div 
                          key={idx} 
                          className="p-3 bg-[#fbf3dd] rounded-xl border border-[#FAD7A0] text-xs text-[#1e1c0e] font-semibold flex items-start gap-2"
                        >
                          <Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                          <span>{kp}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Markdown Detailed summary body */}
                {aiReviewSummary?.summary && (
                  <div className="bg-[#fef9e7]/40 p-4 rounded-xl border border-[#cac6bc]/30 space-y-1">
                    <span className="text-[10px] font-bold text-[#49473f] uppercase block tracking-widest border-b pb-1 mb-2">
                      📝 考前宏观知识漏洞复盘
                    </span>
                    <div className="prose prose-sm text-xs space-y-2 text-[#49473f]">
                      {renderMarkdown(aiReviewSummary.summary)}
                    </div>
                  </div>
                )}

                <div className="pt-3 flex gap-2">
                  <button
                    onClick={() => {
                      setIsReviewOpen(false);
                      triggerToast("📋 复习要点已成功同步到系统剪贴板！方便随时复习。");
                    }}
                    className="flex-1 py-2 rounded-xl bg-[#615f51] text-white font-bold text-xs"
                  >
                    同步保存复习笔记
                  </button>
                  <button
                    onClick={() => setIsReviewOpen(false)}
                    className="py-2 px-4 rounded-xl border border-[#615f51] text-[#615f51] font-bold text-xs"
                  >
                    我知道了
                  </button>
                </div>

              </div>
            )}
          </div>
        </div>
      )}




      {/* Upload/Add Wrong Question Floating Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setIsUploadModalOpen(false)}>
          <div 
            className="bg-white border border-[#cac6bc]/50 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 relative animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-dashed border-[#cac6bc]/30 pb-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#615f51]" />
                <h3 className="font-bold text-sm text-[#1e1c0e]">上传最新考试试卷</h3>
              </div>
              <button 
                onClick={() => setIsUploadModalOpen(false)}
                className="text-xs text-[#7a776e] bg-[#f5eed7] hover:bg-[#eae2cc] px-2 py-1 rounded-full font-bold transition-all"
              >
                关闭
              </button>
            </div>

            <p className="text-xs text-[#49473f] leading-relaxed">
              这里是分布式考场！欢迎分享你最新的期中、期末、统考真题或高质量模拟卷。上传成功后将发布在云端共享库供所有同学免费下载！
            </p>

            {/* Input 1: Paper Title */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#49473f] block">
                试卷名称 <span className="text-red-500">*</span>
              </label>
              <input 
                type="text"
                placeholder="如：2025年秋季高等数学A期末统考真题（含标准答案）.pdf"
                className="w-full text-xs p-2.5 bg-white border border-[#cac6bc] focus:border-[#615f51] focus:ring-1 focus:ring-[#615f51] rounded-xl outline-none transition-all placeholder:text-[#7a776e]/60"
                value={uploadPaperTitle}
                onChange={(e) => setUploadPaperTitle(e.target.value)}
                required
              />
            </div>

            {/* Selector: Subject */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#49473f] block">所属科目</label>
              <select 
                className="w-full text-xs p-2.5 bg-white border border-[#cac6bc] focus:border-[#615f51] focus:ring-1 focus:ring-[#615f51] rounded-xl outline-none transition-all"
                value={uploadPaperSubject}
                onChange={(e) => setUploadPaperSubject(e.target.value)}
              >
                <option value="高等数学">高等数学</option>
                <option value="大学物理">大学物理</option>
                <option value="考研英语">考研英语</option>
                <option value="中国近代史">中国近代史</option>
              </select>
            </div>

            {/* Input 2: Uploader Name */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#49473f] block">分享者署名（可选）</label>
              <input 
                type="text"
                placeholder="默认：匿名学长（可输入如：物理精算师、研路相伴等）"
                className="w-full text-xs p-2.5 bg-white border border-[#cac6bc] focus:border-[#615f51] focus:ring-1 focus:ring-[#615f51] rounded-xl outline-none transition-all placeholder:text-[#7a776e]/60"
                value={uploadPaperUploader}
                onChange={(e) => setUploadPaperUploader(e.target.value)}
              />
            </div>

            {/* Drag and Drop Zone Container */}
            <div 
              className={`border-2 border-dashed rounded-xl p-4 text-center transition-all ${
                dragOver 
                  ? "border-[#615f51] bg-[#fafafa]" 
                  : selectedFile 
                    ? "border-green-400 bg-green-50/20" 
                    : "border-[#cac6bc] bg-[#fafafa]/50 hover:bg-[#fafafa]"
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              <input 
                type="file" 
                id="modal-paper-file-picker" 
                className="hidden" 
                accept=".pdf,.docx,.doc,.png,.jpg,.jpeg,.zip"
                onChange={handleFileChange}
              />
              <label htmlFor="modal-paper-file-picker" className="cursor-pointer space-y-2 block">
                <Upload className={`w-6 h-6 mx-auto ${selectedFile ? "text-green-600" : "text-[#615f51]"}`} />
                <div>
                  {selectedFile ? (
                    <p className="text-xs font-bold text-green-700">
                      📸 选定文件: {selectedFile.name}
                    </p>
                  ) : (
                    <p className="text-xs text-[#49473f] font-medium">
                      拖放试卷文件/截图至此，或 <strong className="text-[#615f51] hover:underline">点击选择文件</strong>
                    </p>
                  )}
                  <span className="text-[9px] text-[#7a776e] block mt-0.5">
                    (支持 PDF, DOCX, ZIP, PNG, JPG 格式白板/作业图)
                  </span>
                </div>
              </label>
            </div>

            <button
              onClick={handleUploadPaper}
              className="w-full py-3 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all outline-none shadow-md cursor-pointer active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FAD7A0] fill-current" />
              <span>立即上传并向全校共享（免费）</span>
            </button>
          </div>
        </div>
      )}


      {/* Floating Action Button for generating wrong questions */}
      {activeTab === "wrong-book" && !isQuizMode && (
        <button
          onClick={() => {
            setManualInput("");
            setSelectedFile(null);
            setFileBase64(null);
            setIsAddWrongModalOpen(true);
          }}
          className="fixed right-6 bottom-20 z-40 w-14 h-14 bg-[#1e1c0e] hover:bg-[#615f51] text-[#fff9ec] rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-108 active:scale-95 group border-2 border-white cursor-pointer"
          title="生成/录入错题"
        >
          <Sparkles className="w-5 h-5 transition-transform group-hover:rotate-12 animate-pulse" />
        </button>
      )}


      {/* Add / Generate Wrong Question Modal */}
      {isAddWrongModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setIsAddWrongModalOpen(false)}>
          <div 
            className="bg-white border border-[#cac6bc]/50 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 relative animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-dashed border-[#cac6bc]/30 pb-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#615f51]" />
                <h3 className="font-bold text-sm text-[#1e1c0e]">智能 AI 录入 & 生成错题</h3>
              </div>
              <button 
                onClick={() => setIsAddWrongModalOpen(false)}
                className="text-xs text-[#7a776e] bg-[#f5eed7] hover:bg-[#eae2cc] px-2 py-1 rounded-full font-bold transition-all"
              >
                关闭
              </button>
            </div>

            <p className="text-xs text-[#49473f] leading-relaxed">
              支持手动输入你的错题草稿，或通过拖放/选择上传错题截图。Gemini 会自动分析题干、科目和解答过程。
            </p>

            {/* Input manual text representation */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#49473f] block">
                草稿备注 / 试题文本
              </label>
              <textarea
                placeholder="例如: 高等数学极限求法 limit x->0 sin2x/x 为什么最后等于 2 呢"
                className="w-full text-xs p-3 bg-white border border-[#cac6bc] focus:border-[#615f51] focus:ring-1 focus:ring-[#615f51] rounded-xl h-24 outline-none transition-all placeholder:text-[#7a776e]/60"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
              />
            </div>

            {/* Drag and Drop Zone Container for Wrong Question Image */}
            <div 
              className={`border-2 border-dashed rounded-xl p-4 text-center transition-all ${
                dragOver 
                  ? "border-[#615f51] bg-[#fafafa]" 
                  : selectedFile 
                    ? "border-green-400 bg-green-50/20" 
                    : "border-[#cac6bc] bg-[#fafafa]/50 hover:bg-[#fafafa]"
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              <input 
                type="file" 
                id="modal-wrong-question-file-picker" 
                className="hidden" 
                accept="image/*"
                onChange={handleFileChange}
              />
              <label htmlFor="modal-wrong-question-file-picker" className="cursor-pointer space-y-2 block">
                <Upload className={`w-6 h-6 mx-auto ${selectedFile ? "text-green-600" : "text-[#615f51]"}`} />
                <div>
                  {selectedFile ? (
                    <p className="text-xs font-bold text-green-700">
                      📸 已选图片: {selectedFile.name}
                    </p>
                  ) : (
                    <p className="text-xs text-[#49473f] font-medium">
                      拖放错题照片/截图至此，或 <strong className="text-[#615f51] hover:underline">点击选择图片</strong>
                    </p>
                  )}
                  <span className="text-[9px] text-[#7a776e] block mt-0.5">
                    (支持 PNG, JPG, JPEG 格式，AI极速识别)
                  </span>
                </div>
              </label>
            </div>

            <button
              onClick={triggerAiOcrParsing}
              disabled={isParsing}
              className="w-full py-3 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-300 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all outline-none shadow-md cursor-pointer"
            >
              {isParsing ? (
                <>
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
                  <span>Gemini 正在精细诊断并录入中...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-[#FAD7A0] fill-current animate-pulse" />
                  <span>智能诊断并录入错题本</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}


      {/* Modern Fixed Bottom Navigation Bar Dock Component */}
      <nav id="bottom-navigation-dock" className="fixed bottom-0 left-0 right-0 w-full flex justify-around items-center px-6 py-2 bg-white/95 backdrop-blur-md border-t border-[#eae8e0]/85 z-50 shadow-lg">
        
        {/* Tab 1: 梦学 Home */}
        <button 
          onClick={() => {
            setActiveTab("home");
            setIsQuizMode(false);
          }}
          className={`flex flex-col items-center justify-center transition-all px-6 py-1.5 rounded-xl ${
            activeTab === "home" && !isQuizMode
              ? "bg-[#615f51] text-[#fff9ec] font-bold shadow-sm scale-102"
              : "text-[#7a776e] hover:text-[#1e1c0e]"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span className="text-[10px] mt-0.5 font-bold">梦学</span>
        </button>

        {/* Tab 2: 刷题 Quiz */}
        <button 
          onClick={() => {
            setActiveTab("quiz");
            setIsQuizMode(false);
          }}
          className={`flex flex-col items-center justify-center transition-all px-6 py-1.5 rounded-xl ${
            activeTab === "quiz" || isQuizMode
              ? "bg-[#615f51] text-[#fff9ec] font-bold shadow-sm scale-102"
              : "text-[#7a776e] hover:text-[#1e1c0e]"
          }`}
        >
          <Bolt className="w-4 h-4" />
          <span className="text-[10px] mt-0.5 font-bold">刷题</span>
        </button>

        {/* Tab 3: 错题本 Workspace */}
        <button 
          onClick={() => {
            setActiveTab("wrong-book");
            setIsQuizMode(false);
          }}
          className={`flex flex-col items-center justify-center transition-all px-6 py-1.5 rounded-xl ${
            activeTab === "wrong-book" && !isQuizMode
              ? "bg-[#615f51] text-[#fff9ec] font-bold shadow-sm scale-102"
              : "text-[#7a776e] hover:text-[#1e1c0e]"
          }`}
        >
          <BookMarked className="w-4 h-4" />
          <span className="text-[10px] mt-0.5 font-bold">错题本</span>
        </button>

      </nav>

    </div>
  );
}
