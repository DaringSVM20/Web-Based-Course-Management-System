import { useState } from "react";
import { api } from "../api";

export default function Login({ onLogin }) {
  const [role, setRole]       = useState("student");
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError(""); setLoading(true);
    try {
      const { user } = await api.post("/login", { email, password, role });
      onLogin(user);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // Quick-fill for demo
  const demoFill = (r) => {
    setRole(r);
    setEmail(r === "student" ? "shlok@cms.edu" : "ramesh@cms.edu");
    setPassword("pass123");
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4"
         style={{ backgroundImage: "radial-gradient(ellipse at 20% 50%, rgba(99,102,241,0.15) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(16,185,129,0.1) 0%, transparent 50%)" }}>
      
      <div className="w-full max-w-md">
        {/* Logo / Title */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 mb-4 shadow-lg shadow-indigo-500/30">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">CourseMS</h1>
          <p className="text-slate-400 mt-1 text-sm">Course Management System · MAHE</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          {/* Role Toggle */}
          <div className="flex bg-slate-800 rounded-xl p-1 mb-6">
            {["student", "instructor"].map((r) => (
              <button key={r} onClick={() => setRole(r)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 capitalize
                  ${role === r ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"}`}>
                {r}
              </button>
            ))}
          </div>

          {/* Fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder={role === "student" ? "shlok@cms.edu" : "ramesh@cms.edu"}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm
                           focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                           placeholder:text-slate-600 transition-all" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm
                           focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                           placeholder:text-slate-600 transition-all" />
            </div>
          </div>

          {error && (
            <div className="mt-4 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <button onClick={handleLogin} disabled={loading}
            className="mt-6 w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl
                       transition-all duration-200 shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? "Signing in..." : "Sign In"}
          </button>

          {/* Demo shortcuts */}
          <div className="mt-6 pt-6 border-t border-slate-800">
            <p className="text-center text-xs text-slate-500 mb-3">Demo quick-fill</p>
            <div className="flex gap-2">
              <button onClick={() => demoFill("student")}
                className="flex-1 text-xs text-slate-400 hover:text-indigo-400 border border-slate-700 hover:border-indigo-500/50
                           rounded-lg py-2 transition-all">
                Student Demo
              </button>
              <button onClick={() => demoFill("instructor")}
                className="flex-1 text-xs text-slate-400 hover:text-emerald-400 border border-slate-700 hover:border-emerald-500/50
                           rounded-lg py-2 transition-all">
                Instructor Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
