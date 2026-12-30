import { useState, useEffect, useCallback } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { CheckCircle2, Percent, Clock, CalendarCheck, GraduationCap, BarChart3 } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext";
import StatCard from "../components/StatCard";
import ChartCard from "../components/ChartCard";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";

const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: "1px solid #EFEAF6",
  boxShadow: "0 10px 25px rgba(53,43,69,0.08)",
  fontSize: 12.5,
};

const Analytics = () => {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await api.get("/analytics");
      setData(res.data);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load analytics."));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading) return <Loader label="Crunching your productivity insights..." />;

  const summary = data?.summary || {};
  const weeklyProductivity = data?.weeklyProductivity || [];
  const taskStatus = data?.taskStatusDistribution || [];
  const subjectProgress = data?.subjectWiseProgress || [];
  const habitConsistency = data?.habitConsistency || [];
  const studyTrend = data?.studyHoursTrend || [];

  const hasProductivityData = weeklyProductivity.some((d) => d.hours > 0 || d.tasksCompleted > 0);
  const hasStudyTrend = studyTrend.some((d) => d.hours > 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Analytics & Insights</h1>
          <p>Real-time productivity metrics built from your tasks, syllabus, habits, and revisions.</p>
        </div>
      </div>

      {/* Key Metrics */}
      <section className="stats-grid">
        <StatCard
          title="Total Tasks Completed"
          value={summary.completedTasks ?? 0}
          suffix={`/ ${summary.totalTasks ?? 0}`}
          note="Across all categories"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Task Completion Rate"
          value={summary.taskCompletionRate ?? 0}
          suffix="%"
          icon={Percent}
          tone="purple"
          progress={summary.taskCompletionRate ?? 0}
        />
        <StatCard
          title="Avg. Study Hours"
          value={summary.averageStudyHours ?? 0}
          suffix="hrs/day"
          note={`${summary.totalWeeklyHours ?? 0} hrs this week`}
          icon={Clock}
          tone="blue"
        />
        <StatCard
          title="Most Productive Day"
          value={summary.mostProductiveDay || "—"}
          note="Based on study time & tasks"
          icon={CalendarCheck}
          tone="orange"
        />
        <StatCard
          title="Overall Syllabus Progress"
          value={summary.overallSyllabusProgress ?? 0}
          suffix="%"
          icon={GraduationCap}
          tone="pink"
          progress={summary.overallSyllabusProgress ?? 0}
        />
      </section>

      {/* 5 Recharts Panels */}
      <div className="analytics-grid">
        {/* 1. Weekly Productivity Bar Chart */}
        <ChartCard
          title="Weekly Productivity"
          subtitle="Study hours and completed tasks over the last 7 days."
        >
          {!hasProductivityData ? (
            <EmptyState icon={BarChart3} title="Not enough data yet" description="Complete tasks or log study hours to unlock this chart." />
          ) : (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyProductivity} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1ECF7" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: "#8E84A1", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#8E84A1", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="hours" name="Study Hours" fill="#A78BFA" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="tasksCompleted" name="Tasks Done" fill="#F472B6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        {/* 2. Completed vs Pending Tasks Pie Chart */}
        <ChartCard
          title="Task Status Breakdown"
          subtitle="Completed vs. in-progress vs. pending tasks."
        >
          {taskStatus.length === 0 ? (
            <EmptyState icon={CheckCircle2} title="No tasks recorded" description="Add a few tasks to visualize your completion balance." />
          ) : (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={taskStatus}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={95}
                    paddingAngle={4}
                  >
                    {taskStatus.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 12.5 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        {/* 3. Subject-wise Progress Chart */}
        <ChartCard
          title="Subject-wise Syllabus Progress"
          subtitle="Completion percentage calculated from tracked topics."
        >
          {subjectProgress.length === 0 ? (
            <EmptyState icon={GraduationCap} title="No subjects yet" description="Add subjects and topics to compare progress across courses." />
          ) : (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectProgress} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1ECF7" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: "#8E84A1", fontSize: 11.5 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fill: "#8E84A1", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val, _n, item) => [`${val}% (${item.payload.completed}/${item.payload.total} topics)`, item.payload.fullName]}
                    contentStyle={TOOLTIP_STYLE}
                  />
                  <Bar dataKey="progress" radius={[8, 8, 2, 2]} maxBarSize={44}>
                    {subjectProgress.map((entry) => (
                      <Cell key={entry.fullName} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        {/* 4. Habit Consistency Chart */}
        <ChartCard
          title="Habit Consistency (Last 7 Days)"
          subtitle="Percentage of days completed for each active habit."
        >
          {habitConsistency.length === 0 ? (
            <EmptyState icon={CalendarCheck} title="No habit data yet" description="Check off daily habits to see your consistency scores." />
          ) : (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={habitConsistency} layout="vertical" margin={{ top: 4, right: 18, left: 12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1ECF7" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fill: "#8E84A1", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" width={108} tick={{ fill: "#5E546E", fontSize: 11.5 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val, _n, item) => [`${val}% (${item.payload.daysCompleted}/7 days)`, item.payload.fullName]}
                    contentStyle={TOOLTIP_STYLE}
                  />
                  <Bar dataKey="consistency" radius={[0, 8, 8, 0]} maxBarSize={24}>
                    {habitConsistency.map((entry) => (
                      <Cell key={entry.fullName} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        {/* 5. Study Hours Trend Chart */}
        <ChartCard
          title="14-Day Study Hours Trend"
          subtitle="Monitor how consistent your daily focus time has been."
          className="span-2"
        >
          {!hasStudyTrend ? (
            <EmptyState icon={Clock} title="No study trend yet" description="Log study hours or complete revision sessions to plot your trend." />
          ) : (
            <div className="chart-box" style={{ height: 290 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={studyTrend} margin={{ top: 10, right: 18, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1ECF7" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: "#8E84A1", fontSize: 11.5 }} axisLine={false} tickLine={false} />
                  <YAxis unit="h" tick={{ fill: "#8E84A1", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(val) => [`${val} hrs`, "Study Hours"]} contentStyle={TOOLTIP_STYLE} />
                  <Line
                    type="monotone"
                    dataKey="hours"
                    stroke="#8B6CE8"
                    strokeWidth={3}
                    dot={{ fill: "#8B6CE8", r: 4 }}
                    activeDot={{ r: 6, fill: "#EC4899" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
};

export default Analytics;
