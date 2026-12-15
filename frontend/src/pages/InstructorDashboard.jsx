import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { api } from "../api";

const NAV = [
  { id: "courses",     label: "My Courses",     icon: "📚" },
  { id: "assignments", label: "Assignments",      icon: "📝" },
  { id: "grade",       label: "Grade Students",   icon: "✅" },
];

export default function InstructorDashboard({ user, onLogout }) {
  const [tab, setTab] = useState("courses");

  return (
    <Layout user={user} onLogout={onLogout} navItems={NAV} activeTab={tab} setActiveTab={setTab} accentColor="emerald">
      {tab === "courses"     && <MyCourses     user={user} />}
      {tab === "assignments" && <Assignments   user={user} />}
      {tab === "grade"       && <GradeStudents user={user} />}
    </Layout>
  );
}

// ── My Courses ────────────────────────────────────────────────
function MyCourses({ user }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState({ course_name: "", credits: "" });
  const [msg, setMsg]         = useState(null);

  const load = () => api.get(`/courses/instructor/${user.id}`).then(setCourses).finally(() => setLoading(false));
  useEffect(() => { load(); }, [user.id]);

  const create = async () => {
    if (!form.course_name || !form.credits) return;
    try {
      const c = await api.post("/courses", { ...form, credits: Number(form.credits), instructor_id: user.id });
      setCourses(prev => [...prev, c]);
      setForm({ course_name: "", credits: "" });
      setMsg({ type: "ok", text: "Course created!" });
    } catch (e) {
      setMsg({ type: "err", text: e.message });
    }
  };

  return (
    <div>
      <PageHeader title="My Courses" subtitle="Courses you're teaching" />

      {/* Create Form */}
      <div className="mt-6 bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-white font-semibold mb-4">Create New Course</h3>
        <div className="flex gap-3 flex-wrap">
          <input value={form.course_name} onChange={e => setForm(f => ({ ...f, course_name: e.target.value }))}
            placeholder="Course name"
            className="flex-1 min-w-48 bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-slate-600" />
          <input value={form.credits} onChange={e => setForm(f => ({ ...f, credits: e.target.value }))}
            type="number" min="1" placeholder="Credits"
            className="w-28 bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-slate-600" />
          <button onClick={create}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-all">
            + Create
          </button>
        </div>
        {msg && <p className={`text-xs mt-2 ${msg.type === "ok" ? "text-emerald-400" : "text-red-400"}`}>{msg.text}</p>}
      </div>

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
          {courses.length === 0 && <Empty text="No courses created yet." />}
          {courses.map(c => (
            <div key={c.course_id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-emerald-500/50 transition-all">
              <div className="w-10 h-10 bg-emerald-600/20 rounded-xl flex items-center justify-center mb-3">
                <span className="text-xl">📗</span>
              </div>
              <h3 className="text-white font-semibold">{c.course_name}</h3>
              <span className="text-xs bg-emerald-600/20 text-emerald-400 px-2 py-1 rounded-lg mt-2 inline-block">{c.credits} credits</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Assignments ───────────────────────────────────────────────
function Assignments({ user }) {
  const [courses, setCourses]         = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [form, setForm]               = useState({ title: "", due_date: "", course_id: "" });
  const [msg, setMsg]                 = useState(null);

  useEffect(() => {
    api.get(`/courses/instructor/${user.id}`).then(cs => {
      setCourses(cs);
      if (cs.length > 0) {
        setForm(f => ({ ...f, course_id: cs[0].course_id }));
        return Promise.all(cs.map(c => api.get(`/assignments/course/${c.course_id}`)));
      }
      return [];
    }).then(all => {
      setAssignments(all.flat());
    }).finally(() => setLoading(false));
  }, [user.id]);

  const create = async () => {
    if (!form.title || !form.due_date || !form.course_id) return;
    try {
      const a = await api.post("/assignments", { ...form, course_id: Number(form.course_id) });
      const course = courses.find(c => c.course_id === Number(form.course_id));
      setAssignments(prev => [...prev, { ...a, course_name: course?.course_name }]);
      setForm(f => ({ ...f, title: "", due_date: "" }));
      setMsg({ type: "ok", text: "Assignment created!" });
    } catch (e) {
      setMsg({ type: "err", text: e.message });
    }
  };

  return (
    <div>
      <PageHeader title="Assignments" subtitle="Create and manage assignments" />

      <div className="mt-6 bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-white font-semibold mb-4">Create New Assignment</h3>
        <div className="flex gap-3 flex-wrap">
          <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            placeholder="Assignment title"
            className="flex-1 min-w-48 bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-slate-600" />
          <input value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))}
            type="date"
            className="bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          <select value={form.course_id} onChange={e => setForm(f => ({ ...f, course_id: e.target.value }))}
            className="bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-emerald-500">
            {courses.map(c => <option key={c.course_id} value={c.course_id}>{c.course_name}</option>)}
          </select>
          <button onClick={create}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-all">
            + Create
          </button>
        </div>
        {msg && <p className={`text-xs mt-2 ${msg.type === "ok" ? "text-emerald-400" : "text-red-400"}`}>{msg.text}</p>}
      </div>

      {loading ? <Spinner /> : (
        <div className="space-y-3 mt-4">
          {assignments.length === 0 && <Empty text="No assignments created yet." />}
          {assignments.map(a => (
            <div key={a.assignment_id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex justify-between items-center">
              <div>
                <h3 className="text-white font-medium">{a.title}</h3>
                <p className="text-slate-400 text-sm">{a.course_name}</p>
              </div>
              <span className="text-xs text-slate-500">
                Due: {new Date(a.due_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Grade Students ────────────────────────────────────────────
function GradeStudents({ user }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [grading, setGrading]         = useState({});  // { submission_id: { marks, feedback } }
  const [msg, setMsg]                 = useState({});

  useEffect(() => {
    api.get(`/grades/instructor/${user.id}`).then(setSubmissions).finally(() => setLoading(false));
  }, [user.id]);

  const submitGrade = async (submission_id) => {
    const g = grading[submission_id];
    if (!g?.marks) return;
    try {
      await api.post("/grade", { submission_id, marks: Number(g.marks), feedback: g.feedback || "" });
      setSubmissions(prev => prev.map(s =>
        s.submission_id === submission_id ? { ...s, marks: Number(g.marks), feedback: g.feedback } : s
      ));
      setMsg(m => ({ ...m, [submission_id]: { type: "ok", text: "Graded!" } }));
    } catch (e) {
      setMsg(m => ({ ...m, [submission_id]: { type: "err", text: e.message } }));
    }
  };

  const ungraded = submissions.filter(s => s.marks == null);
  const graded   = submissions.filter(s => s.marks != null);

  return (
    <div>
      <PageHeader title="Grade Students" subtitle="Review and grade student submissions" />

      {loading ? <Spinner /> : (
        <>
          {ungraded.length > 0 && (
            <div className="mt-6">
              <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">
                Pending — {ungraded.length} submissions
              </h3>
              <div className="space-y-3">
                {ungraded.map(s => (
                  <div key={s.submission_id} className="bg-slate-900 border border-amber-500/30 rounded-2xl p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-white font-medium">{s.student_name}</h3>
                        <p className="text-slate-400 text-sm">{s.assignment_title} · {s.course_name}</p>
                        <p className="text-slate-500 text-xs mt-0.5">
                          Submitted: {new Date(s.submit_date).toLocaleDateString("en-IN")}
                        </p>
                      </div>
                      <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-1 rounded-full">Ungraded</span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <input
                        type="number" min="0" max="100" placeholder="Marks (0-100)"
                        value={grading[s.submission_id]?.marks || ""}
                        onChange={e => setGrading(g => ({ ...g, [s.submission_id]: { ...g[s.submission_id], marks: e.target.value } }))}
                        className="w-36 bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm
                                   focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-slate-600" />
                      <input
                        type="text" placeholder="Feedback (optional)"
                        value={grading[s.submission_id]?.feedback || ""}
                        onChange={e => setGrading(g => ({ ...g, [s.submission_id]: { ...g[s.submission_id], feedback: e.target.value } }))}
                        className="flex-1 min-w-48 bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm
                                   focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-slate-600" />
                      <button onClick={() => submitGrade(s.submission_id)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2 rounded-xl text-sm transition-all">
                        Save Grade
                      </button>
                    </div>
                    {msg[s.submission_id] && (
                      <p className={`text-xs mt-2 ${msg[s.submission_id].type === "ok" ? "text-emerald-400" : "text-red-400"}`}>
                        {msg[s.submission_id].text}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {graded.length > 0 && (
            <div className="mt-8">
              <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">
                Graded — {graded.length} submissions
              </h3>
              <div className="space-y-3">
                {graded.map(s => (
                  <div key={s.submission_id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex justify-between items-center">
                    <div>
                      <h3 className="text-white font-medium">{s.student_name}</h3>
                      <p className="text-slate-400 text-sm">{s.assignment_title} · {s.course_name}</p>
                      {s.feedback && <p className="text-slate-500 text-xs mt-0.5 italic">"{s.feedback}"</p>}
                    </div>
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center
                      ${s.marks >= 85 ? "bg-emerald-500/20" : s.marks >= 60 ? "bg-amber-500/20" : "bg-red-500/20"}`}>
                      <span className={`text-lg font-bold
                        ${s.marks >= 85 ? "text-emerald-400" : s.marks >= 60 ? "text-amber-400" : "text-red-400"}`}>
                        {s.marks}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {submissions.length === 0 && <Empty text="No submissions yet." />}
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
  return <div className="mt-10 flex justify-center"><div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>;
}
function Empty({ text }) {
  return <div className="text-center text-slate-500 py-16 text-sm">{text}</div>;
}
