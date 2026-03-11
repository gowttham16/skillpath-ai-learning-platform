import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { GoogleGenAI } from "@google/genai";
import Stripe from "stripe";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import natural from "natural";
import { SimpleLinearRegression } from "ml-regression-simple-linear";
import { LogisticRegression } from "ml-logistic-regression";
import fs from "fs";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("skillpath.db");

// Supabase Client
const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_ANON_KEY || "";
const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT,
    subscription_status TEXT DEFAULT 'free',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    name TEXT,
    platform TEXT,
    duration_weeks INTEGER,
    start_date TEXT,
    completion_percentage INTEGER DEFAULT 0,
    consistency_score INTEGER DEFAULT 0,
    missed_days INTEGER DEFAULT 0,
    pace_ratio REAL DEFAULT 1.0,
    performance_class TEXT DEFAULT 'Beginner',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS milestones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER,
    title TEXT,
    completed BOOLEAN DEFAULT 0,
    week INTEGER,
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS ai_feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER,
    feedback TEXT,
    suggestions TEXT,
    motivation TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS project_recommendations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER,
    title TEXT,
    problem_statement TEXT,
    difficulty TEXT,
    tech_stack TEXT,
    impact TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS detailed_syllabus (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER,
    milestone_id INTEGER,
    topics TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(course_id) REFERENCES courses(id),
    FOREIGN KEY(milestone_id) REFERENCES milestones(id)
  );
`);

const app = express();
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key";
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

// Auth Middleware
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  if (supabase) {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      // Fallback to JWT if Supabase fails (for local dev/testing)
      jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
        if (err) return res.sendStatus(403);
        req.user = decoded;
        next();
      });
    } else {
      req.user = { id: user.id, email: user.email, name: user.user_metadata.name };
      next();
    }
  } else {
    jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
      if (err) return res.sendStatus(403);
      req.user = decoded;
      next();
    });
  }
};

// --- API Routes ---

// Course Recommendation Engine (TF-IDF)
app.post("/api/recommend-courses", async (req, res) => {
  const { skill } = req.body;
  if (!skill) return res.status(400).json({ error: "Skill is required" });

  try {
    const coursesData = JSON.parse(fs.readFileSync(path.join(__dirname, "dataset", "courses.json"), "utf8"));
    const TfIdf = natural.TfIdf;
    const tfidf = new TfIdf();

    coursesData.forEach((course: any) => {
      tfidf.addDocument(`${course.course_name} ${course.skill} ${course.difficulty}`);
    });

    const results: any[] = [];
    tfidf.tfidfs(skill, (i, measure) => {
      results.push({ ...coursesData[i], score: measure });
    });

    const topRecommendations = results
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    res.json(topRecommendations);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Recommendation failed" });
  }
});

// Learning Path Generator (Gemini)
app.post("/api/generate-roadmap", async (req, res) => {
  const { skill } = req.body;
  if (!skill) return res.status(400).json({ error: "Skill is required" });

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const model = "gemini-3-flash-preview";

  const prompt = `
    Generate a detailed learning roadmap for the skill: "${skill}".
    Include 4 sections: Beginner, Intermediate, Advanced, and Projects.
    For each section, provide 3-5 specific topics or milestones.
    Return as JSON with keys: beginner, intermediate, advanced, projects.
  `;

  try {
    const result = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    res.json(JSON.parse(result.text || "{}"));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Roadmap generation failed" });
  }
});

// Progress Prediction Engine (Linear Regression)
app.post("/api/predict-completion", (req, res) => {
  const { study_hours_per_day, difficulty_level, prior_experience } = req.body;
  
  // difficulty_level: 1 (Easy) to 3 (Hard)
  // prior_experience: 0 (None) to 1 (Yes)
  
  // Sample training data: [study_hours_per_day, difficulty_level, prior_experience] -> completion_weeks
  const x = [1, 2, 3, 4, 5, 1, 2, 3, 4, 5];
  const y = [12, 10, 8, 6, 4, 14, 12, 10, 8, 6]; // Simplified for demo
  
  const regression = new SimpleLinearRegression(x, y);
  const basePrediction = regression.predict(study_hours_per_day);
  
  // Adjust for difficulty and experience
  let finalPrediction = basePrediction;
  if (difficulty_level === 3) finalPrediction *= 1.5;
  if (difficulty_level === 2) finalPrediction *= 1.2;
  if (prior_experience === 1) finalPrediction *= 0.7;

  res.json({ predicted_weeks: Math.max(1, Math.round(finalPrediction)) });
});

// Dropout Prediction Engine (Logistic Regression)
app.post("/api/predict-dropout", (req, res) => {
  const { study_hours_per_week, quiz_score, assignment_completion, progress_percentage } = req.body;
  
  // Features: [study_hours_per_week, quiz_score, assignment_completion, progress_percentage]
  // Labels: 0 (No Dropout), 1 (Dropout)
  
  const X = [
    [2, 40, 0.2, 10],
    [10, 80, 0.9, 60],
    [1, 30, 0.1, 5],
    [15, 95, 1.0, 90],
    [5, 50, 0.4, 20]
  ];
  const Y = [1, 0, 1, 0, 1];
  
  const logreg = new LogisticRegression({ numSteps: 1000, learningRate: 5e-3 });
  logreg.train(X, Y);
  
  const prediction = logreg.predict([[study_hours_per_week, quiz_score, assignment_completion, progress_percentage]]);
  const risk = prediction[0] > 0.5 ? "High" : "Low";
  const probability = Math.round(prediction[0] * 100);

  res.json({ dropout_risk: risk, probability: `${probability}%` });
});

// Skill Gap Analyzer (Gemini)
app.post("/api/analyze-skill-gap", async (req, res) => {
  const { current_skills, target_career } = req.body;
  
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const model = "gemini-3-flash-preview";

  const prompt = `
    Analyze the skill gap between current skills: "${current_skills}" and target career: "${target_career}".
    Identify missing skills and recommend specific topics and courses to bridge the gap.
    Also, recommend 2-3 portfolio projects that would help demonstrate these new skills.
    For each project, provide:
    - title
    - description
    - resources (array of links or names)
    
    Return as JSON with keys: missing_skills (array), recommended_topics (array), recommended_courses (array), recommended_projects (array of objects with title, description, resources).
  `;

  try {
    const result = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    res.json(JSON.parse(result.text || "{}"));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Skill gap analysis failed" });
  }
});

// Project Recommendation Engine (Gemini)
app.post("/api/recommend-projects", async (req, res) => {
  const { current_skills, learning_goals } = req.body;
  
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const model = "gemini-3-flash-preview";

  const prompt = `
    Based on the user's current skills: "${current_skills}" and learning goals: "${learning_goals}", 
    recommend 3-4 innovative portfolio projects.
    For each project, provide:
    - title
    - description
    - tech_stack (array)
    - resources (array of objects with name and url)
    
    Return as JSON with a key "projects" containing an array of these project objects.
  `;

  try {
    const result = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    res.json(JSON.parse(result.text || "{}"));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Project recommendation failed" });
  }
});

// Auth
app.post("/api/auth/signup", async (req, res) => {
  const { email, password, name } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    const info = db.prepare("INSERT INTO users (email, password, name) VALUES (?, ?, ?)").run(email, hashedPassword, name);
    const token = jwt.sign({ id: info.lastInsertRowid, email, name }, JWT_SECRET);
    res.json({ token, user: { id: info.lastInsertRowid, email, name, subscription_status: 'free' } });
  } catch (e) {
    res.status(400).json({ error: "Email already exists" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (user && await bcrypt.compare(password, user.password)) {
    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, subscription_status: user.subscription_status } });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

// Courses
app.get("/api/courses", authenticateToken, (req: any, res) => {
  const courses = db.prepare("SELECT * FROM courses WHERE user_id = ?").all(req.user.id);
  res.json(courses);
});

app.post("/api/courses", authenticateToken, (req: any, res) => {
  const { name, platform, duration_weeks, start_date } = req.body;
  const info = db.prepare("INSERT INTO courses (user_id, name, platform, duration_weeks, start_date) VALUES (?, ?, ?, ?, ?)")
    .run(req.user.id, name, platform, duration_weeks, start_date);
  
  // Generate basic milestones
  for (let i = 1; i <= duration_weeks; i++) {
    db.prepare("INSERT INTO milestones (course_id, title, week) VALUES (?, ?, ?)")
      .run(info.lastInsertRowid, `Week ${i} Goals`, i);
  }

  res.json({ id: info.lastInsertRowid });
});

app.get("/api/courses/:id", authenticateToken, (req: any, res) => {
  const course = db.prepare("SELECT * FROM courses WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id);
  if (!course) return res.status(404).json({ error: "Course not found" });
  
  const milestones = db.prepare("SELECT * FROM milestones WHERE course_id = ?").all(req.params.id);
  const feedback = db.prepare("SELECT * FROM ai_feedback WHERE course_id = ? ORDER BY created_at DESC LIMIT 1").get(req.params.id);
  const projects = db.prepare("SELECT * FROM project_recommendations WHERE course_id = ?").all(req.params.id);

  res.json({ ...course, milestones, feedback, projects });
});

app.patch("/api/milestones/:id", authenticateToken, (req: any, res) => {
  const { completed } = req.body;
  db.prepare("UPDATE milestones SET completed = ? WHERE id = ?").run(completed ? 1 : 0, req.params.id);
  
  // Recalculate course progress
  const milestone: any = db.prepare("SELECT course_id FROM milestones WHERE id = ?").get(req.params.id);
  const allMilestones: any[] = db.prepare("SELECT completed FROM milestones WHERE course_id = ?").all(milestone.course_id);
  const completedCount = allMilestones.filter(m => m.completed).length;
  const percentage = Math.round((completedCount / allMilestones.length) * 100);
  
  // Simple classification logic
  let performance = 'Beginner';
  if (percentage > 80) performance = 'High Performer';
  else if (percentage > 50) performance = 'Consistent Learner';
  else if (percentage > 20) performance = 'Inconsistent Learner';

  db.prepare("UPDATE courses SET completion_percentage = ?, performance_class = ? WHERE id = ?")
    .run(percentage, performance, milestone.course_id);

  res.json({ percentage, performance });
});

// AI Analysis
app.post("/api/courses/:id/analyze", authenticateToken, async (req: any, res) => {
  const course: any = db.prepare("SELECT * FROM courses WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id);
  if (!course) return res.status(404).json({ error: "Course not found" });

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const model = "gemini-3-flash-preview";

  const prompt = `
    Analyze this student's learning performance for the course "${course.name}".
    Stats:
    - Completion: ${course.completion_percentage}%
    - Performance Class: ${course.performance_class}
    - Duration: ${course.duration_weeks} weeks
    - Platform: ${course.platform}

    Provide:
    1. Personalized feedback (max 2 sentences)
    2. 3 Improvement suggestions
    3. A motivational message
    
    Return as JSON with keys: feedback, suggestions (array), motivation.
  `;

  try {
    const result = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    const data = JSON.parse(result.text || "{}");
    db.prepare("INSERT INTO ai_feedback (course_id, feedback, suggestions, motivation) VALUES (?, ?, ?, ?)")
      .run(course.id, data.feedback, JSON.stringify(data.suggestions), data.motivation);
    
    res.json(data);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "AI analysis failed" });
  }
});

// Project Recommendations
app.post("/api/courses/:id/projects", authenticateToken, async (req: any, res) => {
  const course: any = db.prepare("SELECT * FROM courses WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id);
  if (!course) return res.status(404).json({ error: "Course not found" });

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const model = "gemini-3-flash-preview";

  const prompt = `
    Suggest a real-world portfolio project for a student completing "${course.name}" on ${course.platform}.
    Return as JSON with keys: title, problem_statement, difficulty, tech_stack, impact.
  `;

  try {
    const result = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    const data = JSON.parse(result.text || "{}");
    db.prepare("INSERT INTO project_recommendations (course_id, title, problem_statement, difficulty, tech_stack, impact) VALUES (?, ?, ?, ?, ?, ?)")
      .run(course.id, data.title, data.problem_statement, data.difficulty, data.tech_stack, data.impact);
    
    res.json(data);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Project generation failed" });
  }
});

// Detailed Syllabus for PDF
app.post("/api/courses/:id/detailed-syllabus", authenticateToken, async (req: any, res) => {
  const course: any = db.prepare("SELECT * FROM courses WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id);
  if (!course) return res.status(404).json({ error: "Course not found" });

  const milestones = db.prepare("SELECT * FROM milestones WHERE course_id = ?").all(req.params.id);
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const model = "gemini-3-flash-preview";

  const prompt = `
    Generate a detailed syllabus for the course "${course.name}" on ${course.platform}.
    For each of the following milestones, provide a list of 25 to 40 specific sub-topics or learning points.
    Milestones: ${milestones.map((m: any) => m.title).join(", ")}
    
    Return as JSON with keys matching the milestone titles, and values being arrays of strings (the sub-topics).
  `;

  try {
    const result = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    const data = JSON.parse(result.text || "{}");
    
    // Store in database
    for (const milestone of milestones as any[]) {
      const topics = data[milestone.title] || [];
      db.prepare("INSERT INTO detailed_syllabus (course_id, milestone_id, topics) VALUES (?, ?, ?)")
        .run(course.id, milestone.id, JSON.stringify(topics));
    }
    
    res.json(data);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Syllabus generation failed" });
  }
});

app.get("/api/courses/:id/detailed-syllabus", authenticateToken, (req: any, res) => {
  const syllabus = db.prepare(`
    SELECT m.title as milestone_title, ds.topics 
    FROM detailed_syllabus ds
    JOIN milestones m ON ds.milestone_id = m.id
    WHERE ds.course_id = ?
  `).all(req.params.id);
  
  const result: any = {};
  syllabus.forEach((s: any) => {
    result[s.milestone_title] = JSON.parse(s.topics);
  });
  
  res.json(result);
});

// Stripe
app.post("/api/payments/create-checkout", authenticateToken, async (req: any, res) => {
  if (!stripe) return res.status(501).json({ error: "Stripe not configured" });

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'usd',
        product_data: { name: 'SkillPath AI Premium' },
        unit_amount: 1900, // $19.00
      },
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `${process.env.APP_URL}/dashboard?payment=success`,
    cancel_url: `${process.env.APP_URL}/pricing?payment=cancelled`,
    client_reference_id: req.user.id.toString(),
  });

  res.json({ url: session.url });
});

// --- Vite Integration ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
