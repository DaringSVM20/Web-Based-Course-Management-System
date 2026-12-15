import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { api } from "../api";

const NAV = [
  { id: "courses",     label: "My Courses",     icon: "📚" },
  { id: "browse",      label: "Browse Courses",  icon: "🔍" },
  { id: "assignments", label: "Assignments",      icon: "📝" },
  { id: "grades",      label: "My Grades",        icon: "🎯" },
];

export default function StudentDashboard({ user, onLogout }) {
  const [tab, setTab] = useState("courses");

  return (
    <Layout user={user} onLogout={onLogout} navItems={NAV} activeTab={tab} setActiveTab={setTab} accentColor="indigo">
      {tab === "courses"     && <MyCourses     user={user} />}
      {tab === "browse"      && <BrowseCourses user={user} />}
      {tab === "assignments" && <Assignments   user={user} />}
      {tab === "grades"      && <Grades        user={user} />}
    </Layout>
  );
}

// ── My Courses ────────────────────────────────────────────────
function MyCourses({ user }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/courses/student/${user.id}`).then(setCourses).finally(() => setLoading(false));
  }, [user.id]);

  return (
    <div>
      <PageHeader title="My Courses" subtitle="Courses you're enrolled in" />
      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-6">
          {courses.length === 0 && <Empty text="No courses enrolled yet. Browse courses to enroll." />}
          {courses.map(c => (
            <div key={c.course_id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-indigo-500/50 transition-all">
              <div className="w-10 h-10 bg-indigo-600/20 rounded-xl flex items-center justify-center mb-3">
                <span className="text-xl">📗</span>
              </div>
              <h3 className="text-white font-semibold">{c.course_name}</h3>
              <p className="text-slate-400 text-sm mt-1">{c.instructor_name}</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs bg-indigo-600/20 text-indigo-400 px-2 py-1 rounded-lg">{c.credits} credits</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Browse & Enroll ───────────────────────────────────────────
function BrowseCourses({ user }) {
  const [all, setAll]         = useState([]);
  const [enrolled, setEnrolled] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [msg, setMsg]         = useState({});

  useEffect(() => {
    Promise.all([
      api.get("/courses"),
      api.get(`/courses/student/${user.id}`)
    ]).then(([all, mine]) => {
      setAll(all);
      setEnrolled(new Set(mine.map(c => c.course_id)));
    }).finally(() => setLoading(false));
  }, [user.id]);

  const enroll = async (course_id) => {
    try {
      await api.post("/enroll", { student_id: user.id, course_id });
      setEnrolled(prev => new Set([...prev, course_id]));
      setMsg(m => ({ ...m, [course_id]: { type: "ok", text: "Enrolled!" } }));
    } catch (e) {
      setMsg(m => ({ ...m, [course_id]: { type: "err", text: e.message } }));
    }
  };

  return (
    <div>
      <PageHeader title="Browse Courses" subtitle="Discover and enroll in available courses" />
      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-6">
          {all.map(c => {
            const isEnrolled = enrolled.has(c.course_id);
            const m = msg[c.course_id];
            return (
              <div key={c.course_id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 transition-all hover:border-slate-700">
                <h3 className="text-white font-semibold">{c.course_name}</h3>
                <p className="text-slate-400 text-sm mt-1">{c.instructor_name}</p>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-lg">{c.credits} credits</span>
                </div>
                {m && (
                  <p className={`text-xs mt-2 ${m.type === "ok" ? "text-emerald-400" : "text-red-400"}`}>{m.text}</p>
                )}
                <button onClick={() => enroll(c.course_id)} disabled={isEnrolled}
                  className={`mt-4 w-full py-2 rounded-xl text-sm font-medium transition-all
                    ${isEnrolled
                      ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                      : "bg-indigo-600 hover:bg-indigo-500 text-white"}`}>
                  {isEnrolled ? "✓ Enrolled" : "Enroll"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Assignments ───────────────────────────────────────────────
function Assignments({ user }) {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [msg, setMsg]                 = useState({});

  useEffect(() => {
    api.get(`/assignments/student/${user.id}`).then(setAssignments).finally(() => setLoading(false));
  }, [user.id]);

  const submit = async (assignment_id) => {
    try {
      await api.post("/submit", { student_id: user.id, assignment_id });
      setAssignments(prev =>
        prev.map(a => a.assignment_id === assignment_id ? { ...a, submitted: 1 } : a)
      );
      setMsg(m => ({ ...m, [assignment_id]: { type: "ok", text: "Submitted!" } }));
    } catch (e) {
      setMsg(m => ({ ...m, [assignment_id]: { type: "err", text: e.message } }));
    }
  };

  const today = new Date();
  const overdue = (d) => new Date(d) < today;

  return (
    <div>
      <PageHeader title="Assignments" subtitle="Track and submit your assignments" />
      {loading ? <Spinner /> : (
        <div className="space-y-3 mt-6">
          {assignments.length === 0 && <Empty text="No assignments found. Enroll in courses to see assignments." />}
          {assignments.map(a => {
            const due = new Date(a.due_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
            const m   = msg[a.assignment_id];
            return (
              <div key={a.assignment_id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-white font-medium">{a.title}</h3>
                    {a.submitted
                      ? <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">Submitted</span>
                      : overdue(a.due_date)
                        ? <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">Overdue</span>
                        : <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">Pending</span>
                    }
                  </div>
                  <p className="text-slate-400 text-sm mt-0.5">{a.course_name}</p>
                  <p className="text-slate-500 text-xs mt-0.5">Due: {due}</p>
                  {m && <p className={`text-xs mt-1 ${m.type === "ok" ? "text-emerald-400" : "text-red-400"}`}>{m.text}</p>}
                </div>
                {!a.submitted && (
                  <button onClick={() => submit(a.assignment_id)}
                    className="shrink-0 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all">
                    Submit
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Grades ────────────────────────────────────────────────────
function Grades({ user }) {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/grades/student/${user.id}`).then(setGrades).finally(() => setLoading(false));
  }, [user.id]);

  const avg = grades.filter(g => g.marks != null).reduce((sum, g, _, arr) =>
    sum + g.marks / arr.length, 0
  );

  const getColor = (m) => m >= 85 ? "text-emerald-400" : m >= 60 ? "text-amber-400" : "text-red-400";
  const getBg    = (m) => m >= 85 ? "bg-emerald-500/20" : m >= 60 ? "bg-amber-500/20" : "bg-red-500/20";

  return (
    <div>
      <PageHeader title="My Grades" subtitle="View your academic performance" />
      {loading ? <Spinner /> : (
        <>
          {grades.filter(g => g.marks != null).length > 0 && (
            <div className="mt-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-6 flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 flex items-center justify-center">
                <span className="text-2xl font-bold text-indigo-400">{avg.toFixed(0)}</span>
              </div>
              <div>
                <p className="text-white font-semibold">Overall Average</p>
                <p className="text-slate-400 text-sm">{grades.filter(g => g.marks != null).length} graded submissions</p>
              </div>
            </div>
          )}
          <div className="space-y-3">
            {grades.length === 0 && <Empty text="No graded assignments yet." />}
            {grades.map((g, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-white font-medium">{g.assignment_title}</h3>
                  <p className="text-slate-400 text-sm">{g.course_name}</p>
                  {g.feedback && (
                    <p className="text-slate-500 text-xs mt-2 italic">"{g.feedback}"</p>
                  )}
                </div>
                {g.marks != null ? (
                  <div className={`shrink-0 w-14 h-14 rounded-xl ${getBg(g.marks)} flex items-center justify-center`}>
                    <span className={`text-lg font-bold ${getColor(g.marks)}`}>{g.marks}</span>
                  </div>
                ) : (
                  <span className="text-xs bg-slate-800 text-slate-500 px-3 py-1.5 rounded-xl">Pending</span>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ── Shared UI ─────────────────────────────────────────────────
function PageHeader({ title, subtitle }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-white">{title}</h2>
      <p className="text-slate-400 mt-1">{subtitle}</p>
    </div>
  );
}

function Spinner() {
  return <div className="mt-10 flex justify-center"><div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>;
}

function Empty({ text }) {
  return <div className="text-center text-slate-500 py-16 text-sm">{text}</div>;
}
