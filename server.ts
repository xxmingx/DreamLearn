import express from "express";
import path from "path";
import dns from "dns";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import * as dotenv from "dotenv";
import { db } from "./db";

// Load environment variables
dotenv.config();

// Ensure local connections are fast
dns.setDefaultResultOrder("ipv4first");

const app = express();
const PORT = 3000;

app.use(express.json());

// Endpoint: Get all uploaded exam papers
app.get("/api/papers", async (req, res) => {
  try {
    const papers = await db.getPapers();
    res.json({ status: "success", papers });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Endpoint: Upload standard exam paper for others
app.post("/api/upload-paper", async (req, res) => {
  const { title, subject, uploader, fileSize } = req.body;
  if (!title || !subject) {
    return res.status(400).json({ status: "error", message: "试卷名称与科目不能为空" });
  }
  try {
    const paper = await db.uploadPaper({ title, subject, uploader, fileSize });
    res.json({ status: "success", paper });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Endpoint: Download exam paper (increments download count)
app.post("/api/download-paper/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const { downloads, paper } = await db.downloadPaper(id);
    res.json({ status: "success", downloads, paper });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Initialize server-side Gemini SDK client
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || "MOCK_KEY",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Endpoint: Generate Study Questions dynamically
app.post("/api/quiz", async (req, res) => {
  const { subject, count = 5 } = req.body;
  try {
    const questions = await db.getQuizQuestions(subject || "高等数学", count);
    res.json({
      status: "success",
      questions
    });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Endpoint: Get all wrong questions
app.get("/api/wrong-questions", async (req, res) => {
  try {
    const questions = await db.getWrongQuestions();
    res.json({ status: "success", questions });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Endpoint: Add a wrong question
app.post("/api/wrong-questions", async (req, res) => {
  const { id, subject, question, options, correctIndex, explanation, difficulty, userNote } = req.body;
  if (!id || !subject || !question) {
    return res.status(400).json({ status: "error", message: "ID、科目和题干不能为空" });
  }
  try {
    const newWrong = await db.addWrongQuestion({
      id,
      subject,
      question,
      options: options || [],
      correctIndex: typeof correctIndex === "number" ? correctIndex : 0,
      explanation: explanation || "",
      difficulty: difficulty || "中",
      userNote
    });
    res.json({ status: "success", question: newWrong });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Endpoint: Update wrong question note
app.put("/api/wrong-questions/:id/note", async (req, res) => {
  const { id } = req.params;
  const { note } = req.body;
  try {
    const updated = await db.updateWrongQuestionNote(id, note || "");
    res.json({ status: "success", question: updated });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Endpoint: Delete a wrong question
app.delete("/api/wrong-questions/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.deleteWrongQuestion(id);
    res.json({ status: "success" });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Endpoint: Submit suggestion / feedback
app.post("/api/feedback", async (req, res) => {
  const { category, content } = req.body;
  if (!category || !content) {
    return res.status(400).json({ status: "error", message: "反馈类别和内容不能为空" });
  }
  try {
    const feedback = await db.submitFeedback(category, content);
    res.json({ status: "success", feedback });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Endpoint: User Registration
app.post("/api/auth/register", async (req, res) => {
  const { username, password, avatar } = req.body;
  if (!username || !password) {
    return res.status(400).json({ status: "error", message: "用户名和密码不能为空" });
  }

  try {
    const existingUser = await db.getUserByUsername(username);
    if (existingUser) {
      return res.status(400).json({ status: "error", message: "该用户名已被注册" });
    }

    const passwordHash = crypto.createHash("sha256").update(password).digest("hex");
    const uid = Math.floor(100000000 + Math.random() * 900000000).toString(); // 9-digit random UID
    const defaultAvatar = avatar || "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150";

    const userProfile = await db.registerUser({
      username,
      passwordHash,
      avatar: defaultAvatar,
      uid
    });

    res.json({ status: "success", user: userProfile });
  } catch (err: any) {
    console.error("Registration error:", err);
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Endpoint: User Login
app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ status: "error", message: "用户名和密码不能为空" });
  }

  try {
    const user = await db.getUserByUsername(username);
    if (!user) {
      return res.status(400).json({ status: "error", message: "用户名或密码错误" });
    }

    const passwordHash = crypto.createHash("sha256").update(password).digest("hex");
    if (user.passwordHash !== passwordHash) {
      return res.status(400).json({ status: "error", message: "用户名或密码错误" });
    }

    res.json({
      status: "success",
      user: {
        id: user.id,
        username: user.username,
        avatar: user.avatar,
        uid: user.uid
      }
    });
  } catch (err: any) {
    console.error("Login error:", err);
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Endpoint: Update User Profile
app.post("/api/auth/update-profile", async (req, res) => {
  const { uid, username, avatar } = req.body;
  if (!uid || !username || !avatar) {
    return res.status(400).json({ status: "error", message: "UID、用户名和头像不能为空" });
  }

  try {
    const userProfile = await db.updateUserProfile(uid, username, avatar);
    res.json({ status: "success", user: userProfile });
  } catch (err: any) {
    console.error("Profile update error:", err);
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Endpoint: Dynamic wrong-questions AI Review & Refine Notes (快速提炼复习)
app.post("/api/review-summary", async (req, res) => {
  const { wrongQuestions } = req.body;

  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || !wrongQuestions || wrongQuestions.length === 0) {
    return res.json({
      summary: "### 💡 当前错题提炼复习要点\n\n- **针对高等数学的极限与连续公式**：要牢记两个重要极限：\n  1. $\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$\n  2. $\\lim_{x \\to \\infty} (1 + \\frac{1}{x})^x = e$\n- **大学物理简谐振动公式**：振动方程为 $x = A\\cos(\\omega t + \\phi)$，注意角频率 $\\omega = 2\\pi f$ 的推导与转化。\n- **复习建议**：针对这些知识疑难，每天进行15分钟概念推导与针对性刷题，效果最为稳固。",
      keyPoints: [
        "记住两个重要极限公式，用于解决极限未定式。",
        "物理简谐周期运动中位移、速度、加速度的相位偏差。",
        "经常做常错词汇反差复习，英语重在语境词根理解。"
      ]
    });
  }

  try {
    const listText = wrongQuestions.map((q: any, i: number) => {
      return `${i + 1}. [科目: ${q.subject}] 题目: ${q.question}。正确选项是选项[${q.correctIndex}]: ${q.options?.[q.correctIndex] || ""}。`;
    }).join("\n");

    const prompt = `你是一位AI教学辅导金牌讲师。请根据以下学生的错题清单，提炼出关键的知识漏洞：
${listText}

请生成：
1. 一篇美观的 Markdown 语法总结(summary)，包含知识点复盘、易错原因剖析、以及核心公式/方法的高效提炼。
2. 一个包含 3-5 条极致精炼、一针见血的防错贴士/知识卡片要点(keyPoints)。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Markdown格式的复习重点提炼" },
            keyPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3到5条核心提炼卡片要点"
            }
          },
          required: ["summary", "keyPoints"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Gemini summary error:", error);
    res.json({
      summary: `### ❌ 遇到接口读取问题，自动生成基础复习指南\n\n我们暂时无法联系AI引擎，但已为您汇总当前错题数量：共计 **${wrongQuestions.length}** 道错题。建议您：\n1. 重新翻阅高等数学极限与经典求导例题。\n2. 每日清晨花10分钟复盘自己的错题。`,
      keyPoints: ["重点关注标星的高频错题", "整理高等数学错题思路", "大学物理受力与简谐公式深度背诵"]
    });
  }
});

// Endpoint: Parse Manual Wrong-Question or simulated image upload
app.post("/api/parse-wrong-question", async (req, res) => {
  const { inputText, imageBytes, mimeType } = req.body;

  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    // Return structured default mock output
    return res.json({
      status: "fallback",
      subject: "高等数学",
      question: inputText || "已知函数 $f(X) = \\frac{\\sin(2x)}{x}$，求 $\\lim_{x \\to 0} f(x)$。",
      options: ["0", "1", "2", "不存在"],
      correctIndex: 2,
      difficulty: "中",
      explanation: "利用重要极限 $\\lim_{t \\to 0} \\frac{\\sin t}{t} = 1$。令 $t = 2x$，当 $x \\to 0$ 时 $t \\to 0$。所以原式为 $\\lim_{x \\to 0} 2 \\cdot \\frac{\\sin(2x)}{2x} = 2 \\cdot 1 = 2$。"
    });
  }

  try {
    let contents: any[] = [];
    if (imageBytes && mimeType) {
      contents.push({
        inlineData: {
          data: imageBytes,
          mimeType: mimeType
        }
      });
      contents.push({
        text: `分析这张包含试题的学生错题照片，从中提取试题内容、所属大学科目（如高等数学、大学物理、考研英语、中国近代史、计算机体系结构等）、单项选择题选项、正确答案、难度等级（高/中/低），以及错因解析。如果是文字补充，结合文字分析："${inputText || ""}"`
      });
    } else {
      contents.push({
        text: `分析以下学生上传的关于平时错题的潦草记录或描述。试着将其规整并修正为标准的一道单项选择题：
描述内容："${inputText}"
请根据知识领域自动判断科目（必须是这几者之一：'高等数学'、'大学物理'、'考研英语'、'中国近代史'），并生成选项（包含1个正确项，3个干扰项），确定正确答案编号，以及提供精彩专业的教师解析。`
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING, description: "科目名称（如：高等数学、大学物理、考研英语、中国近代史之一）" },
            question: { type: Type.STRING, description: "提取规整后的客观物理/数学选择具体题干" },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "4个备选答案选项描述"
            },
            correctIndex: { type: Type.INTEGER, description: "正确选项索引（0到3中的数字）" },
            difficulty: { type: Type.STRING, description: "难度分类（低、中、高之一）" },
            explanation: { type: Type.STRING, description: "专业完整的错题核心解析与知识精简总结" }
          },
          required: ["subject", "question", "options", "correctIndex", "difficulty", "explanation"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json({ status: "success", ...parsedData });
  } catch (error: any) {
    console.error("Parse wrong question error:", error);
    res.json({
      status: "fallback",
      subject: "高等数学",
      question: inputText || "已知 $X \\sim N(\\mu, \\sigma^2)$，其概率密度函数的对称轴是？",
      options: ["X = 0", "X = 1", "X = \\mu", "X = \\sigma"],
      correctIndex: 2,
      difficulty: "低",
      explanation: "正态分布曲线的对称轴为 X = 均值 \\mu。"
    });
  }
});

// Serve Vite dynamic server or static files
async function serve() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

serve();

// Fallback questions DB for offline/mock safety
function getSubjectFallbackQuestions(subject: string, count: number) {
  const dataset: Record<string, Array<{ question: string; options: string[]; correctIndex: number; explanation: string }>> = {
    "高等数学": [
      {
        question: "设重要极限 $\\lim_{x \\to 0} \\frac{e^{3x} - 1}{x}$，其极限值为：",
        options: ["1", "3", "0", "1/3"],
        correctIndex: 1,
        explanation: "由等价无穷小代换，当 $u \\to 0$ 时，$e^u - 1 \\sim u$。此处 $u = 3x$，故原式为 $\\lim_{x \\to 0} \\frac{3x}{x} = 3$。"
      },
      {
        question: "设连续函数 $f(x)$ 满足 $\\int_0^1 (x^2 + 2f(x)) dx = 2$，且已知 $\\int_0^1 f(x)dx = c$，求 $c$ 的值：",
        options: ["c=5/6", "c=1", "c=2/3", "c=2"],
        correctIndex: 0,
        explanation: "因为 $\\int_0^1 x^2 dx = [\\frac{x^3}{3}]_0^1 = \\frac{1}{3}$。代入条件 $\\frac{1}{3} + 2c = 2 \\Rightarrow 2c = \\frac{5}{3} \\Rightarrow c = \\frac{5}{6}$。"
      },
      {
        question: "设 $y = 3^x \\ln(x)$，在点 $x=1$ 处的导数值 $y'(1)$ 是：",
        options: ["3", "3\\ln 3", "0", "1"],
        correctIndex: 0,
        explanation: "利用乘积求导法则：$y' = 3^x \\ln 3 \\ln(x) + \\frac{3^x}{x}$。代入 $x=1$，由于 $\\ln(1)=0$，所以 $y'(1) = 0 + \\frac{3^1}{1} = 3$。"
      },
      {
        question: "若 $\\int f(x)dx = x^2 e^{2x} + C$，则原函数 $f(x)$ 等于：",
        options: ["2xe^{2x}", "x e^{2x}(2+2x)", "x^2 e^{2x}", "2x e^{2x}(1+x)"],
        correctIndex: 3,
        explanation: "$f(x) = (x^2 e^{2x})' = (2x)e^{2x} + x^2(2e^{2x}) = e^{2x}(2x + 2x^2) = 2x e^{2x}(1+x)$。"
      },
      {
        question: "曲面 $z = x^2 + 2y^2$ 在点 $(1, 1, 3)$ 处的切平面方程为：",
        options: ["2x + 4y - z = 3", "x + y - z = -1", "4x + 2y - z = 3", "2x + 2y - z = 1"],
        correctIndex: 0,
        explanation: "法向量 $\\vec{n} = (2, 4, -1)$。曲面切平面定义公式 $2(x-1) + 4(y-1) - (z-3) = 0 \\Rightarrow 2x + 4y - z = 3$。"
      }
    ],
    "大学物理": [
      {
        question: "简谐振动系统的总机械能 $E$ 正比于什么？",
        options: ["振幅的平方 $A^2$", "振幅 $A$", "角频率的倒数", "物体的质量平方"],
        correctIndex: 0,
        explanation: "总机械能 $E = \\frac{1}{2} k A^2$，其中 $k$ 是弹性系数。因此系统的总能量与系统振幅的平方正比。"
      },
      {
        question: "一列简谐横波在弹性介质中传播，已知波速 $u$。若质点振动的角频率增大一倍，该波的波长 $\\lambda$ 将：",
        options: ["增大一倍", "减小到原先的一半", "保持不变", "增大两倍"],
        correctIndex: 1,
        explanation: "因波速 $u = \\lambda \\cdot f$ 由介质决定，质点角频率 $\\omega = 2\\pi f$ 增大一倍，即频率 $f$ 增大一倍。要保持波速 $u$ 不变，波长 $\\lambda = u / f$ 将减小到原来的一半。"
      },
      {
        question: "在热力学中，关于理想气体内能的描述，正确的是：",
        options: ["内能只取决于气体的温度", "内能只取决于气体的体积", "内能只取决于气体的压强", "内能由温度和体积共同决定"],
        correctIndex: 0,
        explanation: "对于理想气体，其分子间无相互作用，分子势能为零。故理想气体的内能仅是温度的单值函数。"
      },
      {
        question: "静电场中，关于电势与电场强度的关系，正确的是：",
        options: ["场强为零的地方电势也一定为零", "电势为零的地方场强也一定为零", "场强相等的地方电势必定相等", "场强方向总是指向电势降低最快的方向"],
        correctIndex: 3,
        explanation: "根据梯度关系 $\\vec{E} = -\\nabla V$，电场强度方向总是指向电势降低最快的方向。"
      },
      {
        question: "在双缝干涉实验中，若用单色红光代替单色蓝光，则干涉条纹的间距将：",
        options: ["变宽", "变窄", "不变", "条纹消失"],
        correctIndex: 0,
        explanation: "条纹间距公式为 $\\Delta x = \\frac{L}{d} \\lambda$。红光的波长比蓝光长，因此其条纹间距将变宽。"
      }
    ],
    "考研英语": [
      {
        question: "We must carefully analyze the latent danger in this system. The word 'latent' most nearly means:",
        options: ["obvious", "hidden", "deadly", "negligible"],
        correctIndex: 1,
        explanation: "Latent means present but not active, visible or obvious; hidden, such as latent heat, latent capability."
      },
      {
        question: "The economic downturn has triggered a ________ decline in consumer confidence index.",
        options: ["conspicuous", "mysterious", "suspicious", "tedious"],
        correctIndex: 0,
        explanation: "Conspicuous means highly visible or noticeable; a 'conspicuous decline' is a remarkable/obvious decline."
      },
      {
        question: "Despite the hardship, she persisted ________ pursuing her dream of becoming a researcher.",
        options: ["on", "at", "in", "with"],
        correctIndex: 2,
        explanation: "Persist in doing something is a standard grammar collocation, meaning to continue steadfastly."
      },
      {
        question: "His explanation was so ________ that everyone in the conference hall expressed confusion.",
        options: ["explicit", "ambiguous", "lucid", "straightforward"],
        correctIndex: 1,
        explanation: "Ambiguous means open to more than one interpretation or unclear, which corresponds to the audience's 'confusion'."
      },
      {
        question: "The newly established environment policy is expected to ________ clean energy technology.",
        options: ["accelerate", "accumulate", "accommodate", "accomplish"],
        correctIndex: 0,
        explanation: "Accelerate means to increase speed or hasten development. Here, it fits accelerating transition/development of clean technology."
      }
    ],
    "中国近代史": [
      {
        question: "1840年鸦片战争后，中国社会开始发生根本性的变化，逐步演变为：",
        options: ["封建社会", "半殖民地半封建社会", "资本主义社会", "社会主义社会"],
        correctIndex: 1,
        explanation: "鸦片战争是中国近代史的开端。战后中国逐步沦为半殖民地半封建社会。"
      },
      {
        question: "近代中国睁眼看世界的第一人以及他编撰的地理名著是：",
        options: ["魏源《海国图志》", "林则徐《四洲志》", "严复《天演论》", "孙中山《建国方略》"],
        correctIndex: 1,
        explanation: "林则徐是近代中国睁眼看世界的第一人。他在广州主持编译了《四洲志》，为魏源编写《海国图志》奠定了基础。"
      },
      {
        question: "洋务运动时期，洋务派提出的根本指导思想/口号是：",
        options: ["自强、求富", "中体西用", "民主与科学", "师夷长技以制夷"],
        correctIndex: 1,
        explanation: "洋务运动的根本指导思想是“中学为体，西学为用”（中体西用），而其具体实践口号为“自强”和“求富”。"
      },
      {
        question: "在中国近代史上，标志着新民主主义革命开端的历史事件是：",
        options: ["辛亥革命", "五四运动", "中国共产党成立", "南昌起义"],
        correctIndex: 1,
        explanation: "1919年爆发的五四运动，无产阶级作为独立的政治力量登上历史舞台，标志着新民主主义革命的开端。"
      },
      {
        question: "提出“物竞天择，适者生存”社会进化论思想，翻译《天演论》的近代著名启蒙思想家是：",
        options: ["康有为", "梁启康", "严复", "谭嗣同"],
        correctIndex: 2,
        explanation: "严复是中国近代史上杰出的启蒙思想家、翻译家，他翻译了赫胥黎的《天演论》，向国人传递了适者生存的进化论思想，起到了极大的启蒙作用。"
      }
    ]
  };

  const selected = dataset[subject] || dataset["高等数学"];
  // Shuffle or slice
  return selected.slice(0, count);
}
