import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Check,
  ChevronDown,
  ChevronRight,
  Trash2,
  Pencil,
  BookOpen,
  User,
  BrainCircuit,
} from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext";
import ProgressBar from "../components/ProgressBar";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";

const SubjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [subject, setSubject] = useState(null);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [collapsedUnits, setCollapsedUnits] = useState({});
  const [topicFilter, setTopicFilter] = useState("all"); // all | incomplete | completed

  // Modals
  const [unitModal, setUnitModal] = useState({ open: false, editing: null });
  const [unitForm, setUnitForm] = useState({ title: "", description: "" });

  const [topicModal, setTopicModal] = useState({ open: false, unitId: null, editing: null });
  const [topicForm, setTopicForm] = useState({ title: "", notes: "" });

  const [subInputs, setSubInputs] = useState({});
  const [confirmState, setConfirmState] = useState({ open: false, type: null, item: null });
  const [saving, setSaving] = useState(false);

  const fetchSubjectDetails = useCallback(async () => {
    try {
      const { data } = await api.get(`/subjects/${id}`);
      setSubject(data.subject);
      setUnits(data.units || []);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not load subject details."));
      navigate("/subjects");
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    fetchSubjectDetails();
  }, [fetchSubjectDetails]);

  const toggleUnitCollapse = (unitId) => {
    setCollapsedUnits((prev) => ({ ...prev, [unitId]: !prev[unitId] }));
  };

  // --- Unit CRUD ---
  const openAddUnit = () => {
    setUnitForm({ title: "", description: "" });
    setUnitModal({ open: true, editing: null });
  };

  const openEditUnit = (unit) => {
    setUnitForm({ title: unit.title, description: unit.description || "" });
    setUnitModal({ open: true, editing: unit });
  };

  const handleSaveUnit = async (e) => {
    e.preventDefault();
    if (!unitForm.title.trim()) {
      toast.error("Unit title is required.");
      return;
    }
    try {
      setSaving(true);
      if (unitModal.editing) {
        await api.put(`/syllabus/units/${unitModal.editing._id}`, unitForm);
        toast.success("Unit updated!");
      } else {
        await api.post("/syllabus/units", { subjectId: id, ...unitForm });
        toast.success("Unit added!");
      }
      setUnitModal({ open: false, editing: null });
      fetchSubjectDetails();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  // --- Topic CRUD ---
  const openAddTopic = (unitId) => {
    setTopicForm({ title: "", notes: "" });
    setTopicModal({ open: true, unitId, editing: null });
  };

  const openEditTopic = (topic) => {
    setTopicForm({ title: topic.title, notes: topic.notes || "" });
    setTopicModal({ open: true, unitId: topic.unit, editing: topic });
  };

  const handleSaveTopic = async (e) => {
    e.preventDefault();
    if (!topicForm.title.trim()) {
      toast.error("Topic title is required.");
      return;
    }
    try {
      setSaving(true);
      if (topicModal.editing) {
        await api.put(`/syllabus/topics/${topicModal.editing._id}`, topicForm);
        toast.success("Topic updated!");
      } else {
        await api.post("/syllabus/topics", {
          subjectId: id,
          unitId: topicModal.unitId,
          ...topicForm,
        });
        toast.success("Topic added!");
      }
      setTopicModal({ open: false, unitId: null, editing: null });
      fetchSubjectDetails();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleTopic = async (topicId) => {
    try {
      await api.patch(`/syllabus/topics/${topicId}/toggle`);
      fetchSubjectDetails();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  // --- Subtopic CRUD ---
  const handleAddSubtopic = async (topicId) => {
    const title = (subInputs[topicId] || "").trim();
    if (!title) return;
    try {
      await api.post(`/syllabus/topics/${topicId}/subtopics`, { title });
      setSubInputs((prev) => ({ ...prev, [topicId]: "" }));
      fetchSubjectDetails();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleToggleSubtopic = async (topicId, subId) => {
    try {
      await api.patch(`/syllabus/topics/${topicId}/subtopics/${subId}/toggle`);
      fetchSubjectDetails();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteSubtopic = async (topicId, subId) => {
    try {
      await api.delete(`/syllabus/topics/${topicId}/subtopics/${subId}`);
      fetchSubjectDetails();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  // --- Delete Confirm ---
  const handleConfirmDelete = async () => {
    try {
      setSaving(true);
      if (confirmState.type === "unit") {
        await api.delete(`/syllabus/units/${confirmState.item._id}`);
        toast.success("Unit deleted.");
      } else if (confirmState.type === "topic") {
        await api.delete(`/syllabus/topics/${confirmState.item._id}`);
        toast.success("Topic deleted.");
      }
      setConfirmState({ open: false, type: null, item: null });
      fetchSubjectDetails();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading syllabus tracker..." />;
  if (!subject) return null;

  const accent = subject.color || "#A78BFA";

  return (
    <div>
      <button type="button" className="btn-ghost" onClick={() => navigate("/subjects")} style={{ marginBottom: 12 }}>
        <ArrowLeft size={16} /> Back to Subjects
      </button>

      {/* Subject Overview Banner */}
      <div className="panel" style={{ marginBottom: 22, borderTop: `5px solid ${accent}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
          <div style={{ maxWidth: 680 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <h1 style={{ fontSize: 26, fontWeight: 800 }}>{subject.name}</h1>
              {subject.code && (
                <span className="badge" style={{ background: `${accent}20`, color: accent }}>
                  {subject.code}
                </span>
              )}
              <span className="badge badge-neutral">{subject.semester}</span>
            </div>
            {subject.description && (
              <p style={{ fontSize: 13.5, color: "var(--text-muted)", marginTop: 8, lineHeight: 1.55 }}>
                {subject.description}
              </p>
            )}
            {subject.teacherName && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "var(--text-subtle)", marginTop: 8 }}>
                <User size={14} /> Instructor: {subject.teacherName}
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link to={`/revision?subject=${subject._id}`} className="btn btn-secondary btn-sm">
              <BrainCircuit size={16} /> Smart Revise
            </Link>
            <button type="button" className="btn btn-primary btn-sm" onClick={openAddUnit}>
              <Plus size={16} /> Add Unit
            </button>
          </div>
        </div>

        <div style={{ marginTop: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 8 }}>
            <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>
              Overall Subject Syllabus Progress ({subject.completedTopics} / {subject.totalTopics} topics completed)
            </span>
            <strong style={{ color: accent, fontSize: 15 }}>{subject.completionPercentage}%</strong>
          </div>
          <ProgressBar value={subject.completionPercentage} color={accent} size="lg" />
        </div>
      </div>

      {/* Filter tabs */}
      <div className="filter-tabs">
        {[
          { key: "all", label: `All Topics (${subject.totalTopics})` },
          { key: "incomplete", label: `Incomplete (${subject.totalTopics - subject.completedTopics})` },
          { key: "completed", label: `Completed (${subject.completedTopics})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`tab-btn ${topicFilter === tab.key ? "active" : ""}`}
            onClick={() => setTopicFilter(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Units & Topics */}
      {units.length === 0 ? (
        <div className="panel">
          <EmptyState
            icon={BookOpen}
            title="No syllabus units yet"
            description="Start by adding Unit 1, then add topics and subtopics under it to track your progress."
            action={
              <button type="button" className="btn btn-primary btn-sm" onClick={openAddUnit}>
                <Plus size={16} /> Add First Unit
              </button>
            }
          />
        </div>
      ) : (
        units.map((unit) => {
          const isCollapsed = Boolean(collapsedUnits[unit._id]);
          const filteredTopics = (unit.topics || []).filter((t) => {
            if (topicFilter === "completed") return t.isCompleted;
            if (topicFilter === "incomplete") return !t.isCompleted;
            return true;
          });

          return (
            <div className="unit-card" key={unit._id}>
              <div className="unit-header" onClick={() => toggleUnitCollapse(unit._id)}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
                  {isCollapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
                  <div style={{ minWidth: 0 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800 }}>{unit.title}</h3>
                    {unit.description && (
                      <small style={{ color: "var(--text-subtle)", fontSize: 12 }}>{unit.description}</small>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 14 }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ width: 120, display: "flex", alignItems: "center", gap: 8 }}>
                    <ProgressBar value={unit.completionPercentage} color={accent} size="sm" />
                    <span style={{ fontSize: 12, fontWeight: 800, color: "var(--text)", minWidth: 34, textAlign: "right" }}>
                      {unit.completionPercentage}%
                    </span>
                  </div>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openAddTopic(unit._id)}>
                    <Plus size={14} /> Topic
                  </button>
                  <button type="button" className="action-icon-btn" onClick={() => openEditUnit(unit)} aria-label="Edit unit">
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="action-icon-btn danger"
                    onClick={() => setConfirmState({ open: true, type: "unit", item: unit })}
                    aria-label="Delete unit"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {!isCollapsed && (
                <div className="unit-body">
                  {filteredTopics.length === 0 ? (
                    <p style={{ fontSize: 13, color: "var(--text-subtle)", padding: "8px 0" }}>
                      {unit.topics?.length === 0
                        ? "No topics added in this unit yet. Click \"+ Topic\" to add one."
                        : "No topics match the current filter."}
                    </p>
                  ) : (
                    filteredTopics.map((topic) => (
                      <div className="topic-item" key={topic._id}>
                        <div className="topic-row">
                          <button
                            type="button"
                            className={`task-check ${topic.isCompleted ? "checked" : ""}`}
                            style={{ marginTop: 0 }}
                            onClick={() => handleToggleTopic(topic._id)}
                            aria-label="Toggle topic completion"
                          >
                            {topic.isCompleted && <Check size={13} strokeWidth={3} />}
                          </button>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className={`task-title ${topic.isCompleted ? "done" : ""}`}>{topic.title}</div>
                            {topic.notes && (
                              <small style={{ color: "var(--text-subtle)", fontSize: 11.5 }}>{topic.notes}</small>
                            )}
                          </div>
                          <div style={{ display: "flex", gap: 4 }}>
                            <button type="button" className="action-icon-btn" onClick={() => openEditTopic(topic)} aria-label="Edit topic">
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="action-icon-btn danger"
                              onClick={() => setConfirmState({ open: true, type: "topic", item: topic })}
                              aria-label="Delete topic"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        {/* Subtopics */}
                        <div className="subtopic-list">
                          {(topic.subtopics || []).map((sub) => (
                            <div className="subtopic-row" key={sub._id}>
                              <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", flex: 1 }}>
                                <input
                                  type="checkbox"
                                  checked={sub.isCompleted}
                                  onChange={() => handleToggleSubtopic(topic._id, sub._id)}
                                  style={{ accentColor: accent, width: 15, height: 15 }}
                                />
                                <span style={{ textDecoration: sub.isCompleted ? "line-through" : "none", opacity: sub.isCompleted ? 0.65 : 1 }}>
                                  {sub.title}
                                </span>
                              </label>
                              <button
                                type="button"
                                className="action-icon-btn danger"
                                style={{ width: 24, height: 24 }}
                                onClick={() => handleDeleteSubtopic(topic._id, sub._id)}
                                aria-label="Delete subtopic"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          ))}

                          <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                            <input
                              type="text"
                              className="toolbar-input"
                              style={{ padding: "5px 10px", fontSize: 12, flex: 1, maxWidth: 280 }}
                              placeholder="Add subtopic & press Enter..."
                              value={subInputs[topic._id] || ""}
                              onChange={(e) => setSubInputs((p) => ({ ...p, [topic._id]: e.target.value }))}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleAddSubtopic(topic._id);
                                }
                              }}
                            />
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ padding: "4px 10px", fontSize: 11.5 }}
                              onClick={() => handleAddSubtopic(topic._id)}
                            >
                              + Add
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Unit Modal */}
      <Modal
        isOpen={unitModal.open}
        onClose={() => setUnitModal({ open: false, editing: null })}
        title={unitModal.editing ? "Edit Unit" : "Add Syllabus Unit"}
        maxWidth={460}
      >
        <form onSubmit={handleSaveUnit}>
          <div className="form-group">
            <label>Unit Title *</label>
            <input
              className="form-control"
              placeholder="e.g. Unit 1: Process Management"
              value={unitForm.title}
              onChange={(e) => setUnitForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              className="form-control"
              rows={2}
              placeholder="Short summary of this unit..."
              value={unitForm.description}
              onChange={(e) => setUnitForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setUnitModal({ open: false, editing: null })}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? "Saving..." : unitModal.editing ? "Save Unit" : "Add Unit"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Topic Modal */}
      <Modal
        isOpen={topicModal.open}
        onClose={() => setTopicModal({ open: false, unitId: null, editing: null })}
        title={topicModal.editing ? "Edit Topic" : "Add Topic"}
        maxWidth={460}
      >
        <form onSubmit={handleSaveTopic}>
          <div className="form-group">
            <label>Topic Title *</label>
            <input
              className="form-control"
              placeholder="e.g. CPU Scheduling Algorithms"
              value={topicForm.title}
              onChange={(e) => setTopicForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label>Revision Notes (optional)</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Key formulas, references, or important reminders..."
              value={topicForm.notes}
              onChange={(e) => setTopicForm((p) => ({ ...p, notes: e.target.value }))}
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setTopicModal({ open: false, unitId: null, editing: null })}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? "Saving..." : topicModal.editing ? "Save Topic" : "Add Topic"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmState.open}
        onClose={() => setConfirmState({ open: false, type: null, item: null })}
        onConfirm={handleConfirmDelete}
        loading={saving}
        title={`Delete ${confirmState.type === "unit" ? "Unit" : "Topic"}`}
        message={
          confirmState.type === "unit"
            ? `Delete "${confirmState.item?.title}" and all its topics?`
            : `Delete topic "${confirmState.item?.title}"?`
        }
      />
    </div>
  );
};

export default SubjectDetail;
