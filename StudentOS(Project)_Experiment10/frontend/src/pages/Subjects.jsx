import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, BookOpen } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { SUBJECT_COLORS } from "../utils/helpers";
import SubjectCard from "../components/SubjectCard";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";

const EMPTY_FORM = {
  name: "",
  code: "",
  description: "",
  semester: "Semester 3",
  teacherName: "",
  color: "#A78BFA",
};

const Subjects = () => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSubjects = useCallback(async () => {
    try {
      const { data } = await api.get("/subjects");
      setSubjects(data.subjects || []);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load subjects."));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  const openCreateModal = () => {
    setEditingSubject(null);
    setForm({
      ...EMPTY_FORM,
      semester: user?.semester || "Semester 3",
      color: SUBJECT_COLORS[subjects.length % SUBJECT_COLORS.length],
    });
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (subject) => {
    setEditingSubject(subject);
    setForm({
      name: subject.name || "",
      code: subject.code || "",
      description: subject.description || "",
      semester: subject.semester || "",
      teacherName: subject.teacherName || "",
      color: subject.color || "#A78BFA",
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.name.trim()) {
      setFormError("Subject name is required.");
      return;
    }

    try {
      setSaving(true);
      if (editingSubject) {
        await api.put(`/subjects/${editingSubject._id}`, form);
        toast.success("Subject updated!");
      } else {
        await api.post("/subjects", form);
        toast.success("Subject added!");
      }
      setModalOpen(false);
      fetchSubjects();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/subjects/${deleteTarget._id}`);
      toast.success("Subject deleted.");
      setDeleteTarget(null);
      fetchSubjects();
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
          <h1>Subjects</h1>
          <p>Click any subject card to open its interactive Unit → Topic → Subtopic syllabus tracker.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} /> Add Subject
        </button>
      </div>

      {loading ? (
        <Loader label="Loading your subjects..." />
      ) : subjects.length === 0 ? (
        <div className="panel">
          <EmptyState
            icon={BookOpen}
            title="No subjects yet"
            description="Add your courses to start organizing units, topics, and tracking syllabus completion."
            action={
              <button type="button" className="btn btn-primary btn-sm" onClick={openCreateModal}>
                <Plus size={16} /> Add First Subject
              </button>
            }
          />
        </div>
      ) : (
        <div className="subjects-grid">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject._id}
              subject={subject}
              onOpen={(sub) => navigate(`/subjects/${sub._id}`)}
              onEdit={openEditModal}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSubject ? "Edit Subject" : "Add New Subject"}
      >
        {formError && <div className="form-error">{formError}</div>}
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Subject Name *</label>
            <input
              className="form-control"
              placeholder="e.g. Operating System"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Subject Code</label>
              <input
                className="form-control"
                placeholder="e.g. CS301"
                value={form.code}
                onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label>Semester</label>
              <input
                className="form-control"
                placeholder="e.g. Semester 3"
                value={form.semester}
                onChange={(e) => setForm((p) => ({ ...p, semester: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Teacher Name (optional)</label>
            <input
              className="form-control"
              placeholder="e.g. Dr. Ananya Mehta"
              value={form.teacherName}
              onChange={(e) => setForm((p) => ({ ...p, teacherName: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Brief overview of the course syllabus..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label>Card Accent Color</label>
            <div className="color-picker-row">
              {SUBJECT_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`color-swatch ${form.color === color ? "selected" : ""}`}
                  style={{ background: color }}
                  onClick={() => setForm((p) => ({ ...p, color }))}
                  aria-label={`Select color ${color}`}
                />
              ))}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? "Saving..." : editingSubject ? "Save Changes" : "Add Subject"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Subject"
        message={`Deleting "${deleteTarget?.name}" will also remove all its units and syllabus topics. Are you sure?`}
      />
    </div>
  );
};

export default Subjects;
