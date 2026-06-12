-- 梦学数据库初始化 SQL 脚本
-- 请将此脚本复制并粘贴到 Supabase 控制台的 SQL Editor 中执行，以创建所需的表和初始数据。

-- 1. 创建共享真题表 (exam_papers)
CREATE TABLE IF NOT EXISTS exam_papers (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    uploader TEXT DEFAULT '匿名学长',
    upload_time DATE DEFAULT CURRENT_DATE,
    file_size TEXT DEFAULT '512 KB',
    downloads INTEGER DEFAULT 0
);

-- 2. 创建错题记录表 (wrong_questions)
CREATE TABLE IF NOT EXISTS wrong_questions (
    id TEXT PRIMARY KEY,
    subject TEXT NOT NULL,
    question TEXT NOT NULL,
    options TEXT[] NOT NULL,
    correct_index INTEGER NOT NULL,
    explanation TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    added_at TIMESTAMPTZ DEFAULT NOW(),
    user_note TEXT
);

-- 3. 创建在线刷题题库表 (quiz_questions)
CREATE TABLE IF NOT EXISTS quiz_questions (
    id SERIAL PRIMARY KEY,
    subject TEXT NOT NULL,
    question TEXT NOT NULL,
    options TEXT[] NOT NULL,
    correct_index INTEGER NOT NULL,
    explanation TEXT NOT NULL
);

-- 4. 创建意见反馈表 (feedbacks)
CREATE TABLE IF NOT EXISTS feedbacks (
    id SERIAL PRIMARY KEY,
    category TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. 开启 Row Level Security (RLS) 或配置所有人可读写权限 (由于是共享自修协作网络，配置公开读写策略)
ALTER TABLE exam_papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE wrong_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedbacks ENABLE ROW LEVEL SECURITY;

-- 创建宽限的安全策略 (允许匿名公开访问以实现快速演示)
CREATE POLICY "Allow anonymous read on exam_papers" ON exam_papers FOR SELECT USING (true);
CREATE POLICY "Allow anonymous insert on exam_papers" ON exam_papers FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update on exam_papers" ON exam_papers FOR UPDATE USING (true);

CREATE POLICY "Allow anonymous read on wrong_questions" ON wrong_questions FOR SELECT USING (true);
CREATE POLICY "Allow anonymous insert on wrong_questions" ON wrong_questions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update on wrong_questions" ON wrong_questions FOR UPDATE USING (true);
CREATE POLICY "Allow anonymous delete on wrong_questions" ON wrong_questions FOR DELETE USING (true);

CREATE POLICY "Allow anonymous read on quiz_questions" ON quiz_questions FOR SELECT USING (true);
CREATE POLICY "Allow anonymous insert on quiz_questions" ON quiz_questions FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow anonymous insert on feedbacks" ON feedbacks FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous read on feedbacks" ON feedbacks FOR SELECT USING (true);

-- 5. 创建用户表 (users)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    avatar TEXT,
    uid TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow anonymous read on users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow anonymous insert on users" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update on users" ON users FOR UPDATE USING (true);

