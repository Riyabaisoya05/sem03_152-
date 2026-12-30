import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Search, CheckSquare } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext";
import { toInputDate } from "../utils/helpers";
import TaskCard from "../components/TaskCard";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";

const CATEGORIES = ["Assignment", "Homework", "Revision", "Exam Preparation", "Personal", "Custom"];
const PRIORITIES = ["High", "Medium", "Low"];
const STATUSES = ["Pending", "In Progress", "Completed"];

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "Assignment",
  customCategory: "",
  subject: "",
  priority: "Medium",
  dueDate: toInputDate(new Date()),
  status: "Pending",
};

const Tasks = () => {
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sortBy, setSortBy] = useState("deadline");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const q = searchParams.get("search");
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const fetchTasksAndSubjects = useCallback(async () => {
    try {
      const params = {
        sortBy,
        ...(statusFilter !== "All" && { status: statusFilter }),
        ...(priorityFilter !== "All" && { priority: priorityFilter }),
        ...(categoryFilter !== "All" && { category: categoryFilter }),
        ...(search.trim() && { search: search.trim() }),
      };

      const [taskRes, subRes] = await Promise.all([api.get("/tasks", { params }), api.get("/subjects")]);
      setTasks(taskRes.data.tasks || []);
      setSubjects(subRes.data.subjects || []);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load tasks."));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, categoryFilter, search, sortBy, toast]);

  useEffect(() => {
    const timer = setTimeout(fetchTasksAndSubjects, 180);
    return () => clearTimeout(timer);
  }, [fetchTasksAndSubjects]);

  const openCreateModal = () => {
    setEditingTask(null);
    setForm({ ...EMPTY_FORM, dueDate: toInputDate(new Date()) });
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title || "",
      description: task.description || "",
      category: task.category || "Assignment",
      customCategory: task.customCategory || "",
      subject: task.subject?._id || "",
      priority: task.priority || "Medium",
      dueDate: toInputDate(task.dueDate),
      status: task.status || "Pending",
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!form.title.trim()) {
      setFormError("Please enter a task title.");
      return;
    }
    if (!form.dueDate) {
      setFormError("Please choose a due date.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        ...form,
        title: form.title.trim(),
        subject: form.subject || null,
      };
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, payload);
        toast.success("Task updated!");
      } else {
        await api.post("/tasks", payload);
        toast.success("Task created!");
      }
      setModalOpen(false);
      fetchTasksAndSubjects();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (task) => {
    try {
      const { data } = await api.patch(`/tasks/${task._id}/toggle`);
      toast.success(data.message);
      fetchTasksAndSubjects();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/tasks/${deleteTarget._id}`);
      toast.success("Task deleted.");
      setDeleteTarget(null);
      fetchTasksAndSubjects();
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
          <h1>My Tasks</h1>
          <p>Organize assignments, homework, revisions, and personal goals.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} /> Add Task
        </button>
      </div>

      {/* Status filter pills */}
      <div className="filter-tabs">
        {["All", "Pending", "In Progress", "Completed"].map((tab) => (
          <button
            key={tab}
            type="button"
            className={`tab-btn ${statusFilter === tab ? "active" : ""}`}
            onClick={() => setStatusFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Search + filter + sort toolbar */}
      <div className="toolbar">
        <div className="search-box" style={{ maxWidth: 300 }}>
          <Search size={16} />
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select className="toolbar-select" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="All">All Priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>{p} Priority</option>
          ))}
        </select>

        <select className="toolbar-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select className="toolbar-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="deadline">Sort: Nearest Deadline</option>
          <option value="deadlineDesc">Sort: Latest Deadline</option>
          <option value="priority">Sort: Priority (High First)</option>
          <option value="newest">Sort: Recently Added</option>
        </select>
      </div>

      {loading ? (
        <Loader label="Loading your tasks..." />
      ) : tasks.length === 0 ? (
        <div className="panel">
          <EmptyState
            icon={CheckSquare}
            title="No tasks match your view"
            description="Create a new task or adjust your filters to see more."
            action={
              <button type="button" className="btn btn-primary btn-sm" onClick={openCreateModal}>
                <Plus size={16} /> Add First Task
              </button>
            }
          />
        </div>
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onToggle={handleToggle}
              onEdit={openEditModal}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? "Edit Task" : "Add New Task"}
      >
        {formError && <div className="form-error">{formError}</div>}
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Task Title *</label>
            <input
              className="form-control"
              placeholder="e.g. Complete OS assignment"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Optional notes or checklist details..."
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
              <label>Subject (optional)</label>
              <select
                className="form-control"
                value={form.subject}
                onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
              >
                <option value="">No specific subject</option>
                {subjects.map((sub) => (
                  <option key={sub._id} value={sub._id}>{sub.name}</option>
                ))}
              </select>
            </div>
          </div>

          {form.category === "Custom" && (
            <div className="form-group">
              <label>Custom Category Name</label>
              <input
                className="form-control"
                placeholder="e.g. Lab Practical"
                value={form.customCategory}
                onChange={(e) => setForm((p) => ({ ...p, customCategory: e.target.value }))}
              />
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Priority</label>
              <select
                className="form-control"
                value={form.priority}
                onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Due Date *</label>
              <input
                type="date"
                className="form-control"
                value={form.dueDate}
                onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Status</label>
            <select
              className="form-control"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? "Saving..." : editingTask ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
      />
    </div>
  );
};

export default Tasks;
