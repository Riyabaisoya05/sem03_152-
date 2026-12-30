import { useState, useEffect, useCallback } from "react";
import { Plus, Target, CalendarDays, Pencil, Trash2, CheckCircle2 } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext";
import { formatDate, toInputDate } from "../utils/helpers";
import ProgressBar from "../components/ProgressBar";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";

const GOAL_CATEGORIES = [
  "Academic Goals",
  "Personal Goals",
  "Career Goals",
  "Skill Development",
];

const CATEGORY_COLOR = {
  "Academic Goals": "#A78BFA",
  "Personal Goals": "#F472B6",
  "Career Goals": "#60A5FA",
  "Skill Development": "#34D399",
};

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "Academic Goals",
  startDate: toInputDate(new Date()),
  targetDate: toInputDate(new Date(Date.now() + 14 * 86400000)),
  progress: 0,
  status: "Not Started",
};

const Goals = () => {
  const toast = useToast();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchGoals = useCallback(async () => {
    try {
      const params = categoryFilter !== "All" ? { category: categoryFilter } : {};
      const { data } = await api.get("/goals", { params });
      setGoals(data.goals || []);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load goals."));
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, toast]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const openCreateModal = () => {
    setEditingGoal(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (goal) => {
    setEditingGoal(goal);
    setForm({
      title: goal.title || "",
      description: goal.description || "",
      category: goal.category || "Academic Goals",
      startDate: toInputDate(goal.startDate),
      targetDate: toInputDate(goal.targetDate),
      progress: goal.progress ?? 0,
      status: goal.status || "Not Started",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.targetDate) {
      toast.error("Goal title and target date are required.");
      return;
    }
    try {
      setSaving(true);
      if (editingGoal) {
        await api.put(`/goals/${editingGoal._id}`, form);
        toast.success("Goal updated!");
      } else {
        await api.post("/goals", form);
        toast.success("Goal created!");
      }
      setModalOpen(false);
      fetchGoals();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleProgressChange = async (goal, nextProgress) => {
    setGoals((prev) =>
      prev.map((g) =>
        g._id === goal._id
          ? {
              ...g,
              progress: nextProgress,
              status: nextProgress === 100 ? "Completed" : nextProgress > 0 ? "In Progress" : "Not Started",
            }
          : g
      )
    );
    try {
      await api.put(`/goals/${goal._id}`, { progress: nextProgress });
    } catch (error) {
      toast.error(getErrorMessage(error));
      fetchGoals();
    }
  };

  const handleMarkComplete = async (goal) => {
    try {
      await api.put(`/goals/${goal._id}`, { status: "Completed", progress: 100 });
      toast.success("Goal achieved! 🎉");
      fetchGoals();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/goals/${deleteTarget._id}`);
      toast.success("Goal deleted.");
      setDeleteTarget(null);
      fetchGoals();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Goals</h1>
          <p>Turn semester ambitions into measurable milestones and track your growth.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} /> Add Goal
        </button>
      </div>

      <div className="filter-tabs">
        {["All", ...GOAL_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            className={`tab-btn ${categoryFilter === cat ? "active" : ""}`}
            onClick={() => setCategoryFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading your goals..." />
      ) : goals.length === 0 ? (
        <div className="panel">
          <EmptyState
            icon={Target}
            title="No goals set yet"
            description="Create academic, career, skill, or personal goals to keep yourself inspired."
            action={
              <button type="button" className="btn btn-primary btn-sm" onClick={openCreateModal}>
                <Plus size={16} /> Add First Goal
              </button>
            }
          />
        </div>
      ) : (
        <div className="goals-grid">
          {goals.map((goal) => {
            const color = CATEGORY_COLOR[goal.category] || "#A78BFA";
            const done = goal.status === "Completed";
            return (
              <div className="goal-card" key={goal._id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                  <div>
                    <span className="badge" style={{ background: `${color}20`, color }}>
                      {goal.category}
                    </span>
                    <h3 style={{ fontSize: 17, fontWeight: 800, marginTop: 8 }}>{goal.title}</h3>
                  </div>
                  <div style={{ display: "flex", gap: 2 }}>
                    <button type="button" className="action-icon-btn" onClick={() => openEditModal(goal)} aria-label="Edit goal">
                      <Pencil size={15} />
                    </button>
                    <button type="button" className="action-icon-btn danger" onClick={() => setDeleteTarget(goal)} aria-label="Delete goal">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {goal.description && (
                  <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.5 }}>{goal.description}</p>
                )}

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6 }}>
                    <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Progress</span>
                    <strong>{goal.progress}%</strong>
                  </div>
                  <ProgressBar value={goal.progress} color={done ? "#5CB88A" : color} />
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    className="range-slider"
                    style={{ marginTop: 8 }}
                    value={goal.progress}
                    onChange={(e) => handleProgressChange(goal, Number(e.target.value))}
                    aria-label="Adjust goal progress"
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 11.5, color: "var(--text-subtle)", display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <CalendarDays size={13} /> Target: {formatDate(goal.targetDate, { day: "numeric", month: "short", year: "numeric" })}
                  </span>

                  {done ? (
                    <span className="badge badge-completed">
                      <CheckCircle2 size={12} /> Completed
                    </span>
                  ) : (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleMarkComplete(goal)}>
                      Mark Complete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingGoal ? "Edit Goal" : "Create New Goal"}
      >
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Goal Title *</label>
            <input
              className="form-control"
              placeholder="e.g. Score 9+ SGPA in Semester 3"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Describe how you plan to reach this goal..."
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
                {GOAL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Initial Progress ({form.progress}%)</label>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                className="range-slider"
                style={{ marginTop: 10 }}
                value={form.progress}
                onChange={(e) => setForm((p) => ({ ...p, progress: Number(e.target.value) }))}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Start Date</label>
              <input
                type="date"
                className="form-control"
                value={form.startDate}
                onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>Target Date *</label>
              <input
                type="date"
                className="form-control"
                value={form.targetDate}
                onChange={(e) => setForm((p) => ({ ...p, targetDate: e.target.value }))}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? "Saving..." : editingGoal ? "Save Goal" : "Create Goal"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Goal"
        message={`Delete goal "${deleteTarget?.title}"?`}
      />
    </div>
  );
};

export default Goals;
