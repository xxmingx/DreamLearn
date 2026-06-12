import { Course, RecommendedColumn, WrongQuestion } from "./types";

export const initialCourses: Course[] = [
  {
    title: "高等数学：微积分精讲",
    desc: "王教授带你深入浅出掌握微积分核心与极限制胜法宝",
    progress: 75,
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuD1Gxf8eB8rDOYluiGHM6hwf2d56JEmj0wt_jLyNppsAe66F0gvpxuhZ8Jb2A88IhrQtnBvR0smen_2DECkFrPYmmD_9XhUgvbP3NLWdQEFjd466kqXegjvIXyKANQbG4a7xmGxEAPaLUFk7lnJGmhw-QEahUyaKLnDLp4W6pVeLdw3GVYwxcHpWDLQiDhJfqr-0wqzzmY84WNs7f7C8aHmwFL_ftDTMa0qxIWdreFi7p0hpmM6iHsW_c6Yg-Yuc2B2vhFyelh6zaw",
    heat: 9.8
  },
  {
    title: "中国古代文学专题",
    desc: "品味唐诗宋词与元曲中的家国情怀与美学底蕴",
    progress: 20,
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuA346Ww7Hvm6ZRVKTnq72-W9h_zQGAjTbV3-6-La40eDmDwV43JHyGjeqy4pX4WtrAo5ses2TRkWc2VEFh1DTYtyisiRpSHCC84Z2HGzONWT5fuDVMmyX8BYaFLo-Nc4gypcMB-oI8W97GhAHBWXZUYA-MFz3dZkhk42_SJIORMj9Lluoa2apIxJu3w8wzQYXveuO5mCVHoBWXjmsuBDRoXidjiFm5_ZM9GUs0m7CBwrE892GC0dpxp0AJDrT5kjO8MKTs_1prRKcc",
    heat: 8.9
  },
  {
    title: "大学物理：电磁学探秘",
    desc: "攻克麦克斯韦方程组与静电场核心定理",
    progress: 50,
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDDxDs4kEnxrJtGBx6sLgZ5gKprqITekfdYFGPoF2zwJvOj1ieD0vll8Gy_QJR3HQYoqUjdmVGfZX5SUSlwu-yryu7flz0xflCq6At_wR6l6sKbTCv3cC-a_GT7qZr170U9uk1mpeNV4CkgC4sK4XUUQ8V1hLAHUOfC7skD1eeMY5Ye65uzZwg77dhq3o7ijC1_1l16-8Feb47nRM3TT3hWcLxGLll1UfLztosp-50_jMInQY7L1Rr9K-vUucFtBlI-IZ_W5lejJFs",
    heat: 9.2
  }
];

export const initialColumns: RecommendedColumn[] = [
  {
    title: "高数常考公式集锦",
    learners: "2.4k 人正在学习",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCj2OBobnTEleAobVqC6-_nvhKvAIteb77KE_biulO5V-tIzsGedMVXergG0BYsPO2pB4NZdL_faVRF-wFqi5owgZbnixwOAZh8aYcxNy0hvztEYDNy2liQcpVO6MBhtbmXVnksM0HWEzNe4m_wtCycC8yEA2EeHgU1Ad5HIpof6Wn84qNwSXzGudEkdzqGynDjzvvmHFp_JXZGEbkxDTMzS6YL10mj2mzy5mm8VMlP5hP7i5gVCBxrMX0MxZhZ1dKneP-mBMgcv30"
  }
];

export const initialWrongQuestions: WrongQuestion[] = [
  {
    id: "wrong-1",
    subject: "高等数学",
    question: "设极限常数求算：当 $x \\to 0$ 时，其等价无穷小 $\\ln(1 + x) \\sim x$。对极限 $\\lim_{x \\to 0} \\frac{\\ln(1 + 2x)}{\\sin(3x)}$ 的计算，多位同学误区在错认比例系数，求该极限的值。",
    options: ["1/2", "2/3", "1", "3/2"],
    correctIndex: 1,
    difficulty: "高",
    addedAt: "2026-06-01T10:00:00Z",
    explanation: "利用等价无穷小代换，当 $x \\to 0$ 时，$\\ln(1 + 2x) \\sim 2x$，$\\sin(3x) \\sim 3x$。因此分子分母直接代换得到极限为 $2x / 3x = 2/3$。许多人在系数中粗心计算导致失分。"
  },
  {
    id: "wrong-2",
    subject: "大学物理",
    question: "如图，一长为 $L$ 的轻绳悬挂着一质量为 $M$ 的均质细杆，悬挂位置发生微小偏移时对固有振动周期的讨论，根据能量守恒其在重力摆动力矩下的等效长计算错漏。",
    options: [" $T = 2\\pi \\sqrt{\\frac{L}{g}}$ ", " $T = 2\\pi \\sqrt{\\frac{2L}{3g}}$ ", " $T = 2\\pi \\sqrt{\\frac{L}{2g}}$ ", " $T = 2\\pi \\sqrt{\\frac{3L}{4g}}$ "],
    correctIndex: 1,
    difficulty: "中",
    addedAt: "2026-06-05T14:30:00Z",
    explanation: "由于细杆悬挂时，根据复摆周期公式 $T = 2\\pi \\sqrt{\\frac{I}{mgd}}$，其中 $I = \\frac{1}{3} m L^2$ 是绕悬挂端之转动惯量，重心距 $d = \\frac{1}{2} L$。代入化简即得 $T = 2\\pi \\sqrt{\\frac{\\frac{1}{3} m L^2}{mg \\frac{L}{2}}} = 2\\pi \\sqrt{\\frac{2L}{3g}}$。"
  },
  {
    id: "wrong-3",
    subject: "考研英语",
    question: "Choose a proper contextual synonym corresponding to: 'The newly implemented curriculum has some **tangible** social impact.'",
    options: ["spiritual", "abstract", "concrete & touchable", "destructive"],
    correctIndex: 2,
    difficulty: "中",
    addedAt: "2026-06-09T09:12:00Z",
    explanation: "'Tangible' means capable of being touched; real or concrete. In higher English testing contexts, it serves as the antonym of intangible/abstract."
  },
  {
    id: "wrong-4",
    subject: "中国近代史",
    question: "关于近代洋务运动性质，某些同学忽视了其阶级历史局限，将洋务派兴办民用企业的根本驱动力分析出现方向偏离。洋务派创办民用工业的根本目的在于：",
    options: ["发展资本主义商品经济", "抵制西方国家的经济侵略", "建立近代化军事力量", "维护和巩固清王朝的封建统治"],
    correctIndex: 3,
    difficulty: "低",
    addedAt: "2026-06-10T11:00:00Z",
    explanation: "洋务派属于封建地主阶级，其兴办军事工业 and 民用工业，其根本目的始终是为了‘自强’与‘求富’，借以维护和巩固清王朝的封建等级统治，而非推动真正的社会制度变革。"
  }
];
