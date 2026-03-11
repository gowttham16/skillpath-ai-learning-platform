/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate, useParams } from 'react-router-dom';
import { AuthProvider, useAuth, supabase } from './context/AuthContext';
import { useTheme } from './hooks/useTheme';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Settings, 
  LogOut, 
  Moon, 
  Sun, 
  BookOpen, 
  TrendingUp, 
  Award,
  ChevronRight,
  BrainCircuit,
  Rocket,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  FileDown,
  Loader2,
  Compass,
  Target,
  AlertTriangle,
  Clock,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useEffect } from 'react';
import { cn } from './lib/utils';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// --- Components ---

function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 border-b border-black/5 dark:border-white/10 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md z-50 flex items-center justify-between px-6">
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold">S</div>
        <span className="font-bold text-xl tracking-tight text-zinc-900 dark:text-white">SkillPath AI</span>
      </div>
      
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-zinc-600 dark:text-zinc-400"
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        
        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400 hidden sm:inline">{user.name}</span>
            <button 
              onClick={() => { logout(); navigate('/login'); }}
              className="p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500"
            >
              <LogOut size={20} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="text-sm font-medium text-zinc-600 dark:text-zinc-400 px-4 py-2">Login</Link>
            <Link to="/signup" className="text-sm font-medium bg-emerald-500 text-white px-4 py-2 rounded-full hover:bg-emerald-600 transition-colors">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
}

function Sidebar() {
  const location = window.location.pathname;
  
  const links = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/navigator', icon: Compass, label: 'Learning Navigator' },
    { to: '/add-course', icon: PlusCircle, label: 'Add Course' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 border-r border-black/5 dark:border-white/10 bg-white dark:bg-zinc-950 hidden md:flex flex-col p-4 gap-2">
      {links.map(link => (
        <Link 
          key={link.to}
          to={link.to}
          className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
            location === link.to 
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium" 
              : "text-zinc-500 hover:bg-black/5 dark:hover:bg-white/5"
          )}
        >
          <link.icon size={20} />
          {link.label}
        </Link>
      ))}
    </aside>
  );
}

// --- Pages ---

function LandingPage() {
  return (
    <div className="min-h-screen pt-32 pb-20 px-6 max-w-7xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-6"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm font-medium">
          <BrainCircuit size={16} />
          AI-Powered Learning Performance Tracker
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Master Any Skill with <br /> <span className="text-emerald-500">Precision & AI</span>
        </h1>
        <p className="text-xl text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto">
          SkillPath AI analyzes your learning behavior, predicts completion, and suggests real-world projects to build your portfolio.
        </p>
        <div className="flex items-center justify-center gap-4 pt-4">
          <Link to="/signup" className="px-8 py-4 bg-emerald-500 text-white rounded-full font-bold text-lg hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20">
            Get Started Free
          </Link>
          <Link to="/pricing" className="px-8 py-4 border border-black/10 dark:border-white/10 rounded-full font-bold text-lg hover:bg-black/5 dark:hover:bg-white/5 transition-all">
            View Pricing
          </Link>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-8 mt-32">
        {[
          { icon: TrendingUp, title: "Progress Analytics", desc: "Track completion, consistency, and pace with detailed charts." },
          { icon: BrainCircuit, title: "AI Feedback", desc: "Get personalized insights and motivation based on your study habits." },
          { icon: Rocket, title: "Project Engine", desc: "Receive real-world project suggestions to apply what you've learned." }
        ].map((feature, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-8 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-sm"
          >
            <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500 mb-6">
              <feature.icon size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2 text-zinc-900 dark:text-white">{feature.title}</h3>
            <p className="text-zinc-500 dark:text-zinc-400">{feature.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) alert(error.message);
      else navigate('/dashboard');
    } else {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.token) {
        login(data.token, data.user);
        navigate('/dashboard');
      } else {
        alert(data.error);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md p-8 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-xl"
      >
        <h2 className="text-3xl font-bold mb-6 text-zinc-900 dark:text-white">Welcome Back</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-500 mb-1">Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-500 mb-1">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password} 
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:ring-2 focus:ring-emerald-500 outline-none pr-12"
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          <button className="w-full py-4 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all">
            Login
          </button>
        </form>
        <p className="mt-6 text-center text-zinc-500">
          Don't have an account? <Link to="/signup" className="text-emerald-500 font-medium">Sign Up</Link>
        </p>
      </motion.div>
    </div>
  );
}

function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (supabase) {
      const { data, error } = await supabase.auth.signUp({ 
        email, 
        password,
        options: { data: { name } }
      });
      if (error) alert(error.message);
      else navigate('/dashboard');
    } else {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });
      const data = await res.json();
      if (data.token) {
        login(data.token, data.user);
        navigate('/dashboard');
      } else {
        alert(data.error);
      }
    }
  };

  const getPasswordStrength = (p: string) => {
    if (!p) return null;
    if (p.length < 8) return { label: 'Weak', color: 'text-red-500' };
    if (/[A-Z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p)) return { label: 'Strong', color: 'text-emerald-500' };
    return { label: 'Medium', color: 'text-yellow-500' };
  };

  const strength = getPasswordStrength(password);

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md p-8 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-xl"
      >
        <h2 className="text-3xl font-bold mb-6 text-zinc-900 dark:text-white">Create Account</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-500 mb-1">Full Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-500 mb-1">Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-500 mb-1">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password} 
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:ring-2 focus:ring-emerald-500 outline-none pr-12"
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {strength && (
              <p className={cn("text-xs mt-1 font-medium", strength.color)}>
                Strength: {strength.label} {strength.label !== 'Strong' && "(Use uppercase, numbers, and symbols)"}
              </p>
            )}
          </div>
          <button className="w-full py-4 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all">
            Sign Up
          </button>
        </form>
        <p className="mt-6 text-center text-zinc-500">
          Already have an account? <Link to="/login" className="text-emerald-500 font-medium">Login</Link>
        </p>
      </motion.div>
    </div>
  );
}

function LearningNavigator() {
  const [skill, setSkill] = useState('');
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [roadmap, setRoadmap] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  
  const [studyHours, setStudyHours] = useState('2');
  const [difficulty, setDifficulty] = useState('2');
  const [experience, setExperience] = useState('0');
  const [prediction, setPrediction] = useState<any>(null);

  const [dropoutData, setDropoutData] = useState({
    hours: '10',
    score: '80',
    completion: '0.9',
    progress: '60'
  });
  const [dropoutRisk, setDropoutRisk] = useState<any>(null);

  const [skillGap, setSkillGap] = useState({ current: '', target: '' });
  const [gapAnalysis, setGapAnalysis] = useState<any>(null);

  const handleRecommend = async () => {
    setLoading(true);
    const res = await fetch('/api/recommend-courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skill })
    });
    setRecommendations(await res.json());
    
    const roadmapRes = await fetch('/api/generate-roadmap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skill })
    });
    setRoadmap(await roadmapRes.json());
    setLoading(false);
  };

  const handlePredictCompletion = async () => {
    const res = await fetch('/api/predict-completion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        study_hours_per_day: parseFloat(studyHours), 
        difficulty_level: parseInt(difficulty), 
        prior_experience: parseInt(experience) 
      })
    });
    setPrediction(await res.json());
  };

  const handlePredictDropout = async () => {
    const res = await fetch('/api/predict-dropout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        study_hours_per_week: parseFloat(dropoutData.hours),
        quiz_score: parseFloat(dropoutData.score),
        assignment_completion: parseFloat(dropoutData.completion),
        progress_percentage: parseFloat(dropoutData.progress)
      })
    });
    setDropoutRisk(await res.json());
  };

  const handleAnalyzeGap = async () => {
    setLoading(true);
    const res = await fetch('/api/analyze-skill-gap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        current_skills: skillGap.current, 
        target_career: skillGap.target 
      })
    });
    setGapAnalysis(await res.json());
    setLoading(false);
  };

  return (
    <div className="p-6 md:ml-64 pt-24 min-h-screen space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Compass className="text-emerald-500" size={32} />
        <h1 className="text-3xl font-bold">Learning Navigator</h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Course Recommendation & Roadmap */}
        <div className="p-8 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Zap className="text-yellow-500" size={20} />
            Smart Course Finder & Roadmap
          </h2>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={skill} 
              onChange={e => setSkill(e.target.value)}
              placeholder="Enter a skill (e.g. React, Python)"
              className="flex-1 px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button 
              onClick={handleRecommend}
              disabled={loading}
              className="px-6 py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 disabled:opacity-50"
            >
              {loading ? 'Searching...' : 'Explore'}
            </button>
          </div>

          {recommendations.length > 0 && (
            <div className="space-y-4 pt-4">
              <h3 className="font-bold text-sm uppercase text-zinc-500">Top Recommendations</h3>
              <div className="grid gap-4">
                {recommendations.map((c, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 flex justify-between items-center">
                    <div>
                      <h4 className="font-bold">{c.course_name}</h4>
                      <p className="text-xs text-zinc-500">{c.platform} • {c.difficulty}</p>
                    </div>
                    <span className="text-emerald-500 font-bold">{c.rating} ★</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {roadmap && (
            <div className="space-y-6 pt-6 border-t border-black/5 dark:border-white/5">
              <h3 className="font-bold text-sm uppercase text-zinc-500">AI Learning Path</h3>
              <div className="space-y-4">
                {Object.entries(roadmap).map(([level, topics]: [string, any]) => (
                  <div key={level} className="relative pl-6 border-l-2 border-emerald-500/20">
                    <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-emerald-500" />
                    <h4 className="font-bold capitalize mb-2">{level}</h4>
                    <ul className="text-sm text-zinc-500 space-y-1">
                      {topics.map((t: string, i: number) => <li key={i}>• {t}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Predictions & Analysis */}
        <div className="space-y-8">
          {/* Completion Prediction */}
          <div className="p-8 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Clock className="text-blue-500" size={20} />
              Completion Time Predictor
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs text-zinc-500 block mb-1">Hours/Day</label>
                <input type="number" value={studyHours} onChange={e => setStudyHours(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-black/10 dark:border-white/10 bg-transparent" />
              </div>
              <div>
                <label className="text-xs text-zinc-500 block mb-1">Difficulty (1-3)</label>
                <input type="number" value={difficulty} onChange={e => setDifficulty(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-black/10 dark:border-white/10 bg-transparent" />
              </div>
              <div>
                <label className="text-xs text-zinc-500 block mb-1">Experience (0/1)</label>
                <input type="number" value={experience} onChange={e => setExperience(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-black/10 dark:border-white/10 bg-transparent" />
              </div>
            </div>
            <button onClick={handlePredictCompletion} className="w-full py-3 bg-blue-500 text-white rounded-xl font-bold hover:bg-blue-600">Predict Weeks</button>
            {prediction && (
              <div className="p-4 rounded-2xl bg-blue-500/10 text-blue-600 font-bold text-center">
                Estimated Completion: {prediction.predicted_weeks} Weeks
              </div>
            )}
          </div>

          {/* Dropout Risk */}
          <div className="p-8 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <AlertTriangle className="text-red-500" size={20} />
              Dropout Risk Analyzer
            </h2>
            <button onClick={handlePredictDropout} className="w-full py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600">Analyze Risk</button>
            {dropoutRisk && (
              <div className={cn(
                "p-4 rounded-2xl font-bold text-center",
                dropoutRisk.dropout_risk === 'High' ? "bg-red-500/10 text-red-600" : "bg-emerald-500/10 text-emerald-600"
              )}>
                Risk Level: {dropoutRisk.dropout_risk} ({dropoutRisk.probability})
              </div>
            )}
          </div>

          {/* Skill Gap */}
          <div className="p-8 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Target className="text-purple-500" size={20} />
              Skill Gap Analyzer
            </h2>
            <div className="space-y-4">
              <input 
                type="text" 
                placeholder="Current Skills" 
                value={skillGap.current} 
                onChange={e => setSkillGap({...skillGap, current: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent" 
              />
              <input 
                type="text" 
                placeholder="Target Career" 
                value={skillGap.target} 
                onChange={e => setSkillGap({...skillGap, target: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent" 
              />
              <button onClick={handleAnalyzeGap} disabled={loading} className="w-full py-3 bg-purple-500 text-white rounded-xl font-bold hover:bg-purple-600">Analyze Gap</button>
            </div>
            {gapAnalysis && (
              <div className="space-y-6 pt-4">
                <div>
                  <h4 className="text-xs font-bold text-zinc-500 uppercase">Missing Skills</h4>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {gapAnalysis.missing_skills.map((s: string) => <span key={s} className="px-2 py-1 bg-purple-500/10 text-purple-600 rounded text-xs font-bold">{s}</span>)}
                  </div>
                </div>

                {gapAnalysis.recommended_projects && gapAnalysis.recommended_projects.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-zinc-500 uppercase">Recommended Projects</h4>
                    <div className="grid gap-4">
                      {gapAnalysis.recommended_projects.map((project: any, i: number) => (
                        <div key={i} className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/10 space-y-2">
                          <h5 className="font-bold text-purple-700 dark:text-purple-300">{project.title}</h5>
                          <p className="text-sm text-zinc-600 dark:text-zinc-400">{project.description}</p>
                          {project.resources && project.resources.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {project.resources.map((res: string, j: number) => (
                                <span key={j} className="text-[10px] px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded text-zinc-500 border border-zinc-200 dark:border-zinc-700">
                                  {res}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function LearningMode() {
  const { id: courseId } = useParams();
  const [course, setCourse] = useState<any>(null);
  const { token } = useAuth();

  useEffect(() => {
    if (!courseId) return;
    fetch(`/api/courses/${courseId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(setCourse);
  }, [courseId, token]);

  const toggleMilestone = async (mId: number, current: boolean) => {
    const res = await fetch(`/api/milestones/${mId}`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ completed: !current })
    });
    const data = await res.json();
    setCourse((prev: any) => ({
      ...prev,
      completion_percentage: data.percentage,
      milestones: prev.milestones.map((m: any) => m.id === mId ? { ...m, completed: !current } : m)
    }));
  };

  if (!course) return <div className="p-6 md:ml-64 pt-24">Loading...</div>;

  return (
    <div className="p-6 md:ml-64 pt-24 min-h-screen max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{course.name} - Learning Mode</h1>
          <p className="text-zinc-500">Track your progress and master each lesson.</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-emerald-500">{course.completion_percentage}%</div>
          <div className="text-xs text-zinc-500 uppercase font-bold">Completed</div>
        </div>
      </div>

      <div className="space-y-4">
        {course.milestones.map((m: any) => (
          <div 
            key={m.id}
            className={cn(
              "p-6 rounded-2xl border transition-all flex items-center justify-between",
              m.completed 
                ? "bg-emerald-500/5 border-emerald-500/20" 
                : "bg-white dark:bg-zinc-900 border-black/5 dark:border-white/10"
            )}
          >
            <div className="flex items-center gap-4">
              <button 
                onClick={() => toggleMilestone(m.id, m.completed)}
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center transition-all",
                  m.completed ? "bg-emerald-500 text-white" : "border-2 border-zinc-300 dark:border-zinc-700 text-transparent"
                )}
              >
                <CheckCircle2 size={20} />
              </button>
              <div>
                <h3 className={cn("font-bold", m.completed && "text-zinc-400 line-through")}>{m.title}</h3>
                <p className="text-sm text-zinc-500">Week {m.week} Goals</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Dashboard() {
  const [courses, setCourses] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [projectRecs, setProjectRecs] = useState<any[]>([]);
  const { token, user } = useAuth();

  useEffect(() => {
    fetch('/api/courses', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(setCourses);

    // Fetch recommendations for a default skill or based on interests
    fetch('/api/recommend-courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skill: 'React' })
    })
    .then(res => res.json())
    .then(setRecommendations);

    // Fetch project recommendations
    fetch('/api/recommend-projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        current_skills: 'JavaScript, React, CSS', 
        learning_goals: 'Full-stack development, AI integration' 
      })
    })
    .then(res => res.json())
    .then(data => setProjectRecs(data.projects || []));
  }, [token]);

  return (
    <div className="p-6 md:ml-64 pt-24 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Dashboard</h1>
          <p className="text-zinc-500">Welcome back to your learning path.</p>
        </div>
        <Link to="/add-course" className="flex items-center gap-2 bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-600 transition-all">
          <PlusCircle size={20} />
          Add Course
        </Link>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
          <Link 
            key={course.id} 
            to={`/course/${course.id}`}
            className="p-6 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 hover:shadow-lg transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">
                <BookOpen size={20} />
              </div>
              <span className={cn(
                "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                course.performance_class === 'High Performer' ? "bg-emerald-500/10 text-emerald-500" :
                course.performance_class === 'Consistent Learner' ? "bg-blue-500/10 text-blue-500" :
                "bg-zinc-500/10 text-zinc-500"
              )}>
                {course.performance_class}
              </span>
            </div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-1 group-hover:text-emerald-500 transition-colors">{course.name}</h3>
            <p className="text-sm text-zinc-500 mb-4">{course.platform} • {course.duration_weeks} weeks</p>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-500">Progress</span>
                <span className="font-bold text-zinc-900 dark:text-white">{course.completion_percentage}%</span>
              </div>
              <div className="w-full h-2 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${course.completion_percentage}%` }}
                  className="h-full bg-emerald-500"
                />
              </div>
            </div>
          </Link>
        ))}
        
        {courses.length === 0 && (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-black/5 dark:border-white/5 rounded-3xl">
            <p className="text-zinc-500">No courses added yet. Start your journey today!</p>
          </div>
        )}
      </div>

      {recommendations.length > 0 && (
        <div className="mt-16 space-y-8">
          <div className="flex items-center gap-3">
            <Rocket className="text-emerald-500" size={24} />
            <h2 className="text-2xl font-bold">Recommended for You</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map((c, i) => (
              <div key={i} className="p-6 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2 py-1 bg-emerald-500/10 text-emerald-500 rounded uppercase">{c.difficulty}</span>
                  <span className="text-emerald-500 font-bold">{c.rating} ★</span>
                </div>
                <h3 className="text-lg font-bold">{c.course_name}</h3>
                <p className="text-sm text-zinc-500">{c.platform} • {c.skill}</p>
                <button className="w-full py-2 text-sm font-bold border border-emerald-500 text-emerald-500 rounded-xl hover:bg-emerald-500 hover:text-white transition-all">
                  View Details
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {projectRecs.length > 0 && (
        <div className="mt-16 space-y-8">
          <div className="flex items-center gap-3">
            <Zap className="text-emerald-500" size={24} />
            <h2 className="text-2xl font-bold">Project Ideas for Your Goals</h2>
          </div>
          <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-6">
            {projectRecs.map((project, i) => (
              <div key={i} className="p-8 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 space-y-4 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-zinc-900 dark:text-white">{project.title}</h3>
                  <div className="flex gap-1">
                    {project.tech_stack?.slice(0, 3).map((tech: string, j: number) => (
                      <span key={j} className="text-[10px] px-2 py-1 bg-emerald-500/10 text-emerald-600 rounded font-bold uppercase">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {project.description}
                </p>
                {project.resources && project.resources.length > 0 && (
                  <div className="pt-4 border-t border-black/5 dark:border-white/5">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase mb-3">Learning Resources</h4>
                    <div className="flex flex-wrap gap-3">
                      {project.resources.map((res: any, j: number) => (
                        <a 
                          key={j} 
                          href={res.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm font-medium text-emerald-500 hover:text-emerald-600 transition-colors"
                        >
                          <ChevronRight size={14} />
                          {res.name}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AddCourse() {
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState('');
  const [duration, setDuration] = useState('4');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const { token } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/courses', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ name, platform, duration_weeks: parseInt(duration), start_date: startDate })
    });
    const data = await res.json();
    if (data.id) navigate(`/course/${data.id}`);
  };

  return (
    <div className="p-6 md:ml-64 pt-24 min-h-screen max-w-2xl">
      <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-8">Add New Course</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="p-8 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-500 mb-1">Course Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Advanced React Patterns"
              className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-500 mb-1">Platform</label>
            <input 
              type="text" 
              value={platform} 
              onChange={e => setPlatform(e.target.value)}
              placeholder="e.g. Udemy, Coursera, YouTube"
              className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-500 mb-1">Duration (Weeks)</label>
              <input 
                type="number" 
                value={duration} 
                onChange={e => setDuration(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-500 mb-1">Start Date</label>
              <input 
                type="date" 
                value={startDate} 
                onChange={e => setStartDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
          </div>
        </div>
        <button className="w-full py-4 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20">
          Create Course Roadmap
        </button>
      </form>
    </div>
  );
}

function CourseDetails() {
  const { id: courseId } = useParams();
  const [course, setCourse] = useState<any>(null);
  const { token } = useAuth();
  const [analyzing, setAnalyzing] = useState(false);
  const [generatingProject, setGeneratingProject] = useState(false);
  const [generatingPDF, setGeneratingPDF] = useState(false);

  useEffect(() => {
    if (!courseId) return;
    fetch(`/api/courses/${courseId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(setCourse);
  }, [courseId, token]);

  const toggleMilestone = async (mId: number, current: boolean) => {
    const res = await fetch(`/api/milestones/${mId}`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ completed: !current })
    });
    const data = await res.json();
    setCourse((prev: any) => ({
      ...prev,
      completion_percentage: data.percentage,
      performance_class: data.performance,
      milestones: prev.milestones.map((m: any) => m.id === mId ? { ...m, completed: !current } : m)
    }));
  };

  const analyzePerformance = async () => {
    setAnalyzing(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/analyze`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setCourse((prev: any) => ({ ...prev, feedback: data }));
    } finally {
      setAnalyzing(false);
    }
  };

  const generateProject = async () => {
    setGeneratingProject(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/projects`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setCourse((prev: any) => ({ ...prev, projects: [...(prev.projects || []), data] }));
    } finally {
      setGeneratingProject(false);
    }
  };

  const generatePDF = async () => {
    setGeneratingPDF(true);
    try {
      // 1. Check if detailed syllabus exists, if not generate it
      let syllabusRes = await fetch(`/api/courses/${courseId}/detailed-syllabus`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      let syllabus = await syllabusRes.json();

      if (Object.keys(syllabus).length === 0) {
        syllabusRes = await fetch(`/api/courses/${courseId}/detailed-syllabus`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        syllabus = await syllabusRes.json();
      }

      // 2. Generate PDF
      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(22);
      doc.setTextColor(16, 185, 129); // Emerald-500
      doc.text("SkillPath AI - Weekly Learning Goals", 14, 22);
      
      doc.setFontSize(16);
      doc.setTextColor(39, 39, 42); // Zinc-800
      doc.text(`Course: ${course.name}`, 14, 32);
      doc.setFontSize(12);
      doc.text(`Platform: ${course.platform}`, 14, 40);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 48);

      let currentY = 60;

      Object.entries(syllabus).forEach(([milestone, topics]: [string, any]) => {
        if (currentY > 250) {
          doc.addPage();
          currentY = 20;
        }

        doc.setFontSize(14);
        doc.setTextColor(16, 185, 129);
        doc.text(milestone, 14, currentY);
        currentY += 10;

        const tableData = topics.map((topic: string, index: number) => [index + 1, topic]);
        
        autoTable(doc, {
          startY: currentY,
          head: [['#', 'Topic / Learning Point']],
          body: tableData,
          theme: 'striped',
          headStyles: { fillColor: [16, 185, 129] },
          margin: { left: 14, right: 14 },
          didDrawPage: (data) => {
            currentY = data.cursor ? data.cursor.y + 15 : 20;
          }
        });
        
        currentY += 10;
      });

      doc.save(`${course.name.replace(/\s+/g, '_')}_Syllabus.pdf`);
    } catch (e) {
      console.error(e);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setGeneratingPDF(false);
    }
  };

  if (!course) return <div className="p-6 md:ml-64 pt-24">Loading...</div>;

  return (
    <div className="p-6 md:ml-64 pt-24 min-h-screen max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-zinc-500 mb-2">
            <Link to="/dashboard" className="hover:text-emerald-500">Dashboard</Link>
            <ChevronRight size={14} />
            <span>{course.name}</span>
          </div>
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-white">{course.name}</h1>
          <p className="text-zinc-500">{course.platform} • Started {new Date(course.start_date).toLocaleDateString()}</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={analyzePerformance}
            disabled={analyzing}
            className="flex items-center gap-2 px-6 py-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-bold hover:opacity-90 transition-all disabled:opacity-50"
          >
            <BrainCircuit size={20} />
            {analyzing ? 'Analyzing...' : 'AI Performance Analysis'}
          </button>
          <button 
            onClick={generatePDF}
            disabled={generatingPDF}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all disabled:opacity-50"
          >
            {generatingPDF ? <Loader2 size={20} className="animate-spin" /> : <FileDown size={20} />}
            {generatingPDF ? 'Generating...' : 'Generate the PDF'}
          </button>
          <Link 
            to={`/course/${courseId}/learn`}
            className="flex items-center gap-2 px-6 py-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-bold hover:opacity-90 transition-all"
          >
            <BookOpen size={20} />
            Learning Mode
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          {/* Progress Card */}
          <div className="p-8 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Course Progress</h2>
              <span className="text-3xl font-bold text-emerald-500">{course.completion_percentage}%</span>
            </div>
            <div className="w-full h-4 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden mb-8">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${course.completion_percentage}%` }}
                className="h-full bg-emerald-500"
              />
            </div>
            
            <div className="space-y-4">
              <h3 className="font-bold text-zinc-500 uppercase text-xs tracking-widest">Milestones</h3>
              {course.milestones.map((m: any) => (
                <div 
                  key={m.id}
                  onClick={() => toggleMilestone(m.id, m.completed)}
                  className="flex items-center gap-4 p-4 rounded-2xl border border-black/5 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-all"
                >
                  {m.completed ? (
                    <CheckCircle2 className="text-emerald-500" size={24} />
                  ) : (
                    <Circle className="text-zinc-300 dark:text-zinc-700" size={24} />
                  )}
                  <span className={cn("font-medium", m.completed && "text-zinc-400 line-through")}>
                    {m.title}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Project Recommendations */}
          <div className="p-8 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Portfolio Projects</h2>
              {course.completion_percentage >= 70 && (
                <button 
                  onClick={generateProject}
                  disabled={generatingProject}
                  className="text-sm font-bold text-emerald-500 hover:underline disabled:opacity-50"
                >
                  {generatingProject ? 'Generating...' : '+ Generate New'}
                </button>
              )}
            </div>
            
            <div className="space-y-6">
              {course.projects?.map((p: any, i: number) => (
                <div key={i} className="p-6 rounded-2xl bg-black/5 dark:bg-white/5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-lg">{p.title}</h4>
                    <span className="text-xs font-bold px-2 py-1 bg-emerald-500/10 text-emerald-500 rounded uppercase">{p.difficulty}</span>
                  </div>
                  <p className="text-zinc-500 text-sm">{p.problem_statement}</p>
                  <div className="flex flex-wrap gap-2">
                    {p.tech_stack.split(',').map((tech: string) => (
                      <span key={tech} className="text-[10px] font-bold px-2 py-1 bg-zinc-200 dark:bg-zinc-800 rounded uppercase">{tech.trim()}</span>
                    ))}
                  </div>
                </div>
              ))}
              
              {(!course.projects || course.projects.length === 0) && (
                <div className="text-center py-10">
                  <p className="text-zinc-500">Complete 70% of the course to unlock AI project recommendations.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {/* AI Feedback Card */}
          <AnimatePresence mode="wait">
            {course.feedback ? (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-8 rounded-3xl bg-emerald-500 text-white shadow-xl shadow-emerald-500/20 space-y-6"
              >
                <div className="flex items-center gap-3">
                  <BrainCircuit size={24} />
                  <h2 className="text-xl font-bold">AI Insight</h2>
                </div>
                <p className="text-emerald-50 font-medium leading-relaxed">
                  "{course.feedback.feedback}"
                </p>
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-200">Suggestions</h4>
                  <ul className="space-y-2">
                    {JSON.parse(course.feedback.suggestions || "[]").map((s: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-4 border-t border-emerald-400">
                  <p className="text-sm italic text-emerald-100">"{course.feedback.motivation}"</p>
                </div>
              </motion.div>
            ) : (
              <div className="p-8 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 text-center space-y-4">
                <BrainCircuit size={40} className="mx-auto text-zinc-300" />
                <p className="text-zinc-500 text-sm">Run AI analysis to get personalized feedback and suggestions.</p>
              </div>
            )}
          </AnimatePresence>

          {/* Performance Stats */}
          <div className="p-8 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 space-y-6">
            <h2 className="text-xl font-bold">Performance</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Classification</span>
                <span className="font-bold">{course.performance_class}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Pace Ratio</span>
                <span className="font-bold">{course.pace_ratio}x</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Consistency</span>
                <span className="font-bold text-emerald-500">{course.consistency_score}/100</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PricingPage() {
  const { token } = useAuth();
  
  const handleUpgrade = async () => {
    const res = await fetch('/api/payments/create-checkout', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 max-w-5xl mx-auto">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold mb-4">Simple, Transparent Pricing</h1>
        <p className="text-zinc-500 text-xl">Invest in your learning performance today.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="p-10 rounded-3xl border border-black/5 dark:border-white/10 bg-white dark:bg-zinc-900 space-y-8">
          <div>
            <h3 className="text-2xl font-bold mb-2">Free</h3>
            <p className="text-zinc-500">Perfect for getting started.</p>
          </div>
          <div className="text-4xl font-bold">$0 <span className="text-lg font-normal text-zinc-500">/ forever</span></div>
          <ul className="space-y-4">
            {['Track up to 2 courses', 'Basic progress analytics', 'Weekly roadmap generation', 'Community support'].map(f => (
              <li key={f} className="flex items-center gap-3 text-zinc-600 dark:text-zinc-400">
                <CheckCircle2 size={20} className="text-emerald-500" />
                {f}
              </li>
            ))}
          </ul>
          <Link to="/signup" className="block w-full py-4 text-center border border-black/10 dark:border-white/10 rounded-xl font-bold hover:bg-black/5 dark:hover:bg-white/5 transition-all">
            Get Started
          </Link>
        </div>

        <div className="p-10 rounded-3xl border-2 border-emerald-500 bg-white dark:bg-zinc-900 space-y-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-emerald-500 text-white px-4 py-1 text-xs font-bold uppercase tracking-widest rounded-bl-xl">Popular</div>
          <div>
            <h3 className="text-2xl font-bold mb-2">Premium</h3>
            <p className="text-zinc-500">For high-performing learners.</p>
          </div>
          <div className="text-4xl font-bold">$19 <span className="text-lg font-normal text-zinc-500">/ month</span></div>
          <ul className="space-y-4">
            {['Unlimited courses', 'AI-powered performance analysis', 'Portfolio project recommendations', 'Smart reminders & notifications', 'Priority AI generation'].map(f => (
              <li key={f} className="flex items-center gap-3 text-zinc-600 dark:text-zinc-400">
                <CheckCircle2 size={20} className="text-emerald-500" />
                {f}
              </li>
            ))}
          </ul>
          <button 
            onClick={handleUpgrade}
            className="w-full py-4 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
          >
            Upgrade Now
          </button>
        </div>
      </div>
    </div>
  );
}

// --- Main App ---

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans transition-colors">
          <Navbar />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <>
                  <Sidebar />
                  <Dashboard />
                </>
              </ProtectedRoute>
            } />

            <Route path="/navigator" element={
              <ProtectedRoute>
                <>
                  <Sidebar />
                  <LearningNavigator />
                </>
              </ProtectedRoute>
            } />
            
            <Route path="/add-course" element={
              <ProtectedRoute>
                <>
                  <Sidebar />
                  <AddCourse />
                </>
              </ProtectedRoute>
            } />

            <Route path="/course/:id" element={
              <ProtectedRoute>
                <>
                  <Sidebar />
                  <CourseDetails />
                </>
              </ProtectedRoute>
            } />

            <Route path="/course/:id/learn" element={
              <ProtectedRoute>
                <>
                  <Sidebar />
                  <LearningMode />
                </>
              </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
}
