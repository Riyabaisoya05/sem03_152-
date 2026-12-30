import { useState, useEffect, useCallback } from "react";
import { Plus, Flame, Check, Pencil, Trash2, Clock, Sparkles } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext";
import { SUBJECT_COLORS, formatDateKey } from "../utils/helpers";
import StatCard from "../components/StatCard";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import Loader from "../components/Loader";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const CATEGORIES = ["Study", "Health", "Skill", "Mindset", "Personal"];

const EMPTY_FORM = {
  name: "",
  description: "",
  category: "Study",
  color: "#A78BFA",
  targetMinutes: 30,
};

const Habits = () => {
  const toast = useToast();

  const [habits, setHabits] = useState([]);
  const [weekDates, setWeekDates] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  const [studyHoursInput, setStudyHoursInput] = useState("2");
  const [loggingHours, setLoggingHours] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const todayKey = formatDateKey(new Date());

  const fetchHabits = useCallback(async () => {
    try {
      const { data } = await api.get("/habits");
      setHabits(data.habits || []);
      setWeekDates(data.weekDates || []);
      setSummary(data.summary || {});
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load habits."));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  const handleToggle = async (habitId, dateKey) => {
    try {
      await api.post(`/habits/${habitId}/toggle`, { date: dateKey });
      fetchHabits();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleLogStudyHours = async (e) => {
    e.preventDefault();
    const hours = Number(studyHoursInput);
    if (Number.isNaN(hours) || hours < 0 || hours > 18) {
      toast.error("Enter valid study hours between 0 and 18.");
      return;
    }
    try {
      setLoggingHours(true);
      await api.post("/habits/study-log", { date: todayKey, hours });
      toast.success(`Logged ${hours} study hour${hours === 1 ? "" : "s"} for today!`);
      fetchHabits();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoggingHours(false);
    }
  };

  const openCreateModal = () => {
    setEditingHabit(null);
    setForm({ ...EMPTY_FORM, color: SUBJECT_COLORS[habits.length % SUBJECT_COLORS.length] });
    setModalOpen(true);
  };

  const openEditModal = (habit) => {
    setEditingHabit(habit);
    setForm({
      name: habit.name || "",
      description: habit.description || "",
      category: habit.category || "Study",
      color: habit.color || "#A78BFA",
      targetMinutes: habit.targetMinutes ?? 30,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Habit name is required.");
      return;
    }
    try {
      setSaving(true);
      if (editingHabit) {
        await api.put(`/habits/${editingHabit._id}`, form);
        toast.success("Habit updated!");
      } else {
        await api.post("/habits", form);
        toast.success("Habit created!");
      }
      setModalOpen(false);
      fetchHabits();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/habits/${deleteTarget._id}`);
      toast.success("Habit deleted.");
      setDeleteTarget(null);
      fetchHabits();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loader label="Loading your habits..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Habit Tracker</h1>
          <p>Build steady daily routines and watch your streaks grow week by week.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} /> Add Habit
        </button>
      </div>

      {/* Summary Stats */}
      <section className="stats-grid stats-grid-3">
        <StatCard
          title="Current Streak"
          value={summary.overallStreak || 0}
          suffix="days"
          note="Keep checking off daily habits"
          icon={Flame}
          tone="orange"
        />
        <StatCard
          title="Weekly Consistency"
          value={summary.weeklyConsistency || 0}
          suffix="%"
          note={`${summary.completedThisWeek || 0} of ${summary.totalPossible || 0} check-ins`}
          icon={Sparkles}
          tone="purple"
          progress={summary.weeklyConsistency || 0}
        />
        <div className="stat-card">
          <div className="stat-top">
            <span>Quick Log Today's Study Hours</span>
            <span className="stat-icon blue"><Clock size={18} /></span>
          </div>
          <form onSubmit={handleLogStudyHours} style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <input
              type="number"
              step="0.5"
              min="0"
              max="18"
              className="form-control"
              style={{ padding: "8px 11px" }}
              value={studyHoursInput}
              onChange={(e) => setStudyHoursInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={loggingHours}>
              {loggingHours ? "..." : "Log hrs"}
            </button>
          </form>
          <p className="stat-note" style={{ marginBottom: 0 }}>Updates Dashboard & Analytics charts live.</p>
        </div>
      </section>

      {/* Weekly Tracker Grid */}
      <div className="panel">
        <div className="panel-heading">
          <div>
            <h3>Weekly Habit Summary</h3>
            <p>Tap any day box to mark a habit completed or undone.</p>
          </div>
        </div>

        <div className="habit-table-wrap">
          <table className="habit-table">
            <thead>
              <tr>
                <th>Habit</th>
                {DAY_NAMES.map((name, i) => (
                  <th key={name} style={{ color: weekDates[i] === todayKey ? "var(--primary-deep)" : undefined }}>
                    {name}
                    {weekDates[i] && (
                      <div style={{ fontSize: 10, fontWeight: 600, marginTop: 2 }}>
                        {weekDates[i].slice(8)}
                      </div>
                    )}
                  </th>
                ))}
                <th>Streak</th>
                <th>Weekly</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {habits.map((habit) => (
                <tr key={habit._id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span
                        style={{
                          width: 11,
                          height: 11,
                          borderRadius: "50%",
                          background: habit.color || "#A78BFA",
                          flexShrink: 0,
                        }}
                      />
                      <div>
                        <strong style={{ display: "block", fontSize: 13.5 }}>{habit.name}</strong>
                        <small style={{ color: "var(--text-subtle)", fontSize: 11 }}>
                          {habit.category} · {habit.targetMinutes} min/day
                        </small>
                      </div>
                    </div>
                  </td>
                  {(habit.weekProgress || []).map((day) => (
                    <td key={day.date}>
                      <button
                        type="button"
                        className={`habit-check-btn ${day.completed ? "done" : ""}`}
                        style={{
                          background: day.completed ? habit.color || "#A78BFA" : undefined,
                          borderColor: day.date === todayKey && !day.completed ? "var(--primary)" : undefined,
                        }}
                        onClick={() => handleToggle(habit._id, day.date)}
                        aria-label={`Toggle ${habit.name} for ${day.date}`}
                      >
                        <Check size={16} strokeWidth={3} />
                      </button>
                    </td>
                  ))}
                  <td>
                    <span className="badge badge-orange">
                      🔥 {habit.streak}d
                    </span>
                  </td>
                  <td>
                    <strong style={{ fontSize: 13, color: "var(--text)" }}>{habit.consistency}%</strong>
                  </td>
                  <td>
                    <div style={{ display: "inline-flex", gap: 2 }}>
                      <button type="button" className="action-icon-btn" onClick={() => openEditModal(habit)} aria-label="Edit habit">
                        <Pencil size={14} />
                      </button>
                      <button type="button" className="action-icon-btn danger" onClick={() => setDeleteTarget(habit)} aria-label="Delete habit">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Habit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingHabit ? "Edit Habit" : "Add Custom Habit"}
        maxWidth={460}
      >
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Habit Name *</label>
            <input
              className="form-control"
              placeholder="e.g. Solve 2 DSA Problems"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <input
              className="form-control"
              placeholder="Short motivation or target..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              <select
                className="form-control"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Daily Target (mins)</label>
              <input
                type="number"
                min="0"
                max="720"
                className="form-control"
                value={form.targetMinutes}
                onChange={(e) => setForm((p) => ({ ...p, targetMinutes: Number(e.target.value) }))}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Color</label>
            <div className="color-picker-row">
              {SUBJECT_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`color-swatch ${form.color === color ? "selected" : ""}`}
                  style={{ background: color }}
                  onClick={() => setForm((p) => ({ ...p, color }))}
                />
              ))}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? "Saving..." : editingHabit ? "Save Habit" : "Add Habit"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Habit"
        message={`Delete "${deleteTarget?.name}" and its logged history?`}
      />
    </div>
  );
};

export default Habits;
