import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckSquare,
  CheckCircle2,
  Clock,
  BookOpen,
  GraduationCap,
  Flame,
  Plus,
  ArrowUpRight,
  Check,
  CalendarDays,
  Sparkles,
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getGreeting, formatDate, formatShortDate, getEventColorMeta } from "../utils/helpers";
import StatCard from "../components/StatCard";
import ProgressBar from "../components/ProgressBar";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";

const Dashboard = () => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.get("/dashboard");
      setData(res.data);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load dashboard data."));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleTask = async (taskId) => {
    try {
      await api.patch(`/tasks/${taskId}/toggle`);
      toast.success("Task updated!");
      loadDashboard();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (loading) return <Loader label="Loading your dashboard..." />;

  const stats = data?.stats || {};
  const todaysTasks = data?.todaysTasks || [];
  const subjectProgress = data?.subjectProgress || [];
  const weeklyActivity = data?.weeklyStudyActivity || [];
  const deadlines = data?.upcomingDeadlines || [];
  const weekStrip = data?.weekStrip || [];
  const dailyQuote = data?.dailyQuote || {
    text: "Believe you can and you're halfway there.",
    author: "Theodore Roosevelt",
  };

  const firstName = user?.name?.split(" ")[0] || "Student";
  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const taskCompletionPct = stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0;

  return (
    <div>
      {/* Welcome Banner */}
      <section className="welcome-banner">
        <div>
          <p className="eyebrow">{todayLabel} ✨</p>
          <h1>
            {getGreeting()}, {firstName}! <span>🌸</span>
          </h1>
          <p className="welcome-sub">
            Ready to make today productive? You have {stats.pendingTasks || 0} pending task
            {stats.pendingTasks === 1 ? "" : "s"} and {stats.todayStudyHours || 0} hrs logged today.
          </p>
          <div className="welcome-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate("/tasks")}>
              <Plus size={16} /> Add Task
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate("/revision")}>
              <Sparkles size={15} /> Start Revision
            </button>
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">📚</div>
      </section>

      {/* 6 Statistics Cards */}
      <section className="stats-grid stats-grid-3">
        <StatCard
          title="Total Tasks"
          value={stats.totalTasks ?? 0}
          note={`${taskCompletionPct}% overall completion`}
          icon={CheckSquare}
          tone="purple"
          progress={taskCompletionPct}
        />
        <StatCard
          title="Completed Tasks"
          value={stats.completedTasks ?? 0}
          suffix={`/ ${stats.totalTasks ?? 0}`}
          note="Great momentum!"
          icon={CheckCircle2}
          tone="green"
          progress={taskCompletionPct}
        />
        <StatCard
          title="Pending Tasks"
          value={stats.pendingTasks ?? 0}
          note="Tasks waiting for you"
          icon={Clock}
          tone="pink"
          progress={stats.totalTasks > 0 ? Math.round((stats.pendingTasks / stats.totalTasks) * 100) : 0}
        />
        <StatCard
          title="Total Subjects"
          value={stats.totalSubjects ?? 0}
          note="Active this semester"
          icon={BookOpen}
          tone="blue"
        />
        <StatCard
          title="Overall Syllabus Progress"
          value={stats.overallSyllabusProgress ?? 0}
          suffix="%"
          note="Across all tracked topics"
          icon={GraduationCap}
          tone="green"
          progress={stats.overallSyllabusProgress ?? 0}
        />
        <StatCard
          title="Current Study Streak"
          value={stats.currentStreak ?? 0}
          suffix="days"
          note={stats.currentStreak > 0 ? "Keep the streak alive!" : "Check off a habit today"}
          icon={Flame}
          tone="orange"
        >
          <div className="streak-strip">
            {weekStrip.map((item) => (
              <span
                key={item.date}
                title={item.date}
                className={`streak-dot ${item.active ? "active" : ""} ${item.isToday ? "today" : ""}`}
              >
                {item.day}
              </span>
            ))}
          </div>
        </StatCard>
      </section>

      {/* Main Grid: Today's Tasks + Subject Progress */}
      <section className="dashboard-grid-main">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Today's Tasks</h3>
              <p>Click the checkbox to complete tasks immediately.</p>
            </div>
            <Link to="/tasks" className="btn btn-secondary btn-sm">
              <Plus size={15} /> New
            </Link>
          </div>

          {todaysTasks.length === 0 ? (
            <EmptyState
              icon={CheckSquare}
              title="No tasks yet"
              description="Add your first assignment, revision, or exam prep task."
              action={
                <Link to="/tasks" className="btn btn-primary btn-sm">
                  Go to My Tasks
                </Link>
              }
            />
          ) : (
            <div>
              {todaysTasks.map((task) => {
                const done = task.status === "Completed";
                return (
                  <div className="task-row-compact" key={task._id}>
                    <button
                      type="button"
                      className={`task-check ${done ? "checked" : ""}`}
                      onClick={() => handleToggleTask(task._id)}
                      aria-label={done ? "Mark pending" : "Mark complete"}
                    >
                      {done && <Check size={13} strokeWidth={3} />}
                    </button>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        className={`task-title ${done ? "done" : ""}`}
                        style={{ fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                      >
                        {task.title}
                      </div>
                      <small style={{ color: "var(--text-subtle)", fontSize: 11.5 }}>
                        {task.subject?.name || task.category} · Due {formatShortDate(task.dueDate)}
                      </small>
                    </div>
                    <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ marginTop: 14 }}>
            <Link to="/tasks" className="btn-ghost">
              View all tasks <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Subject Progress</h3>
              <p>Auto-calculated from completed topics.</p>
            </div>
            <Link to="/subjects" className="btn-ghost">
              All <ArrowUpRight size={14} />
            </Link>
          </div>

          {subjectProgress.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No subjects added"
              description="Add your semester subjects to start tracking syllabus progress."
              action={
                <Link to="/subjects" className="btn btn-primary btn-sm">
                  Add Subject
                </Link>
              }
            />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {subjectProgress.map((subject) => (
                <div
                  key={subject._id}
                  onClick={() => navigate(`/subjects/${subject._id}`)}
                  style={{ cursor: "pointer" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 7 }}>
                    <strong style={{ color: "var(--text)" }}>{subject.name}</strong>
                    <span style={{ color: "var(--text-muted)", fontWeight: 700 }}>{subject.progress}%</span>
                  </div>
                  <ProgressBar value={subject.progress} color={subject.color || "#A78BFA"} />
                  <small style={{ color: "var(--text-subtle)", fontSize: 11, display: "block", marginTop: 4 }}>
                    {subject.completedTopics} of {subject.totalTopics} topics completed
                  </small>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bottom Grid: Weekly Study Activity + Daily Motivation & Deadlines */}
      <section className="dashboard-grid-bottom">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Weekly Study Activity</h3>
              <p>Study hours logged from habits & completed revisions (last 7 days).</p>
            </div>
            <Link to="/analytics" className="btn-ghost">
              Analytics <ArrowUpRight size={14} />
            </Link>
          </div>

          {weeklyActivity.every((d) => d.hours === 0) ? (
            <EmptyState
              icon={Clock}
              title="No study hours logged yet"
              description="Complete daily study habits or log hours on the Habits page to see your chart."
              action={
                <Link to="/habits" className="btn btn-secondary btn-sm">
                  Track Habits
                </Link>
              }
            />
          ) : (
            <div className="chart-box" style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyActivity} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1ECF7" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: "#8E84A1", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#8E84A1", fontSize: 12 }} axisLine={false} tickLine={false} unit="h" />
                  <Tooltip
                    formatter={(val) => [`${val} hrs`, "Study Time"]}
                    contentStyle={{ borderRadius: 12, border: "1px solid #EFEAF6", boxShadow: "0 10px 25px rgba(53,43,69,0.08)" }}
                  />
                  <Bar dataKey="hours" radius={[8, 8, 2, 2]} maxBarSize={38}>
                    {weeklyActivity.map((entry, idx) => (
                      <Cell key={entry.date} fill={idx === weeklyActivity.length - 1 ? "#8B6CE8" : "#D6C8FB"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="quote-card">
            <span className="quote-label">✦ DAILY MOTIVATION</span>
            <h3>"{dailyQuote.text}"</h3>
            <p className="quote-author">— {dailyQuote.author}</p>
            <span className="quote-deco" aria-hidden="true">🌷</span>
          </div>

          <div className="panel" style={{ flex: 1 }}>
            <div className="panel-heading" style={{ marginBottom: 12 }}>
              <div>
                <h3>Upcoming Deadlines</h3>
                <p>Exams, assignments & events ahead.</p>
              </div>
              <Link to="/calendar" className="btn-ghost">
                Calendar <ArrowUpRight size={14} />
              </Link>
            </div>

            {deadlines.length === 0 ? (
              <p style={{ fontSize: 13, color: "var(--text-subtle)", padding: "12px 0" }}>
                No upcoming deadlines or exams scheduled.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {deadlines.slice(0, 4).map((event) => {
                  const meta = getEventColorMeta(event);
                  return (
                    <div
                      key={event._id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 11,
                        padding: "9px 12px",
                        borderRadius: 12,
                        background: "#FCFAFF",
                        border: "1px solid var(--border)",
                      }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: "50%",
                          background: meta.dot,
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{ display: "block", fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {event.title}
                        </strong>
                        <small style={{ color: "var(--text-subtle)", fontSize: 11 }}>
                          <CalendarDays size={11} style={{ verticalAlign: "middle", marginRight: 4 }} />
                          {formatDate(event.date, { day: "numeric", month: "short" })} · {event.time}
                        </small>
                      </div>
                      <span className="badge" style={{ background: meta.bg, color: meta.text }}>
                        {event.type}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
