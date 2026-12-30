import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Plus, CalendarDays, Pencil, Trash2, Clock } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext";
import { formatDateKey, formatDate, toInputDate, getEventColorMeta } from "../utils/helpers";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import Loader from "../components/Loader";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const EVENT_TYPES = ["Event", "Deadline", "Exam", "Reminder"];

const EMPTY_FORM = {
  title: "",
  description: "",
  type: "Event",
  subject: "",
  date: toInputDate(new Date()),
  time: "09:00 AM",
};

const CalendarPage = () => {
  const toast = useToast();

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDateKey, setSelectedDateKey] = useState(() => formatDateKey(new Date()));
  const [events, setEvents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const fetchCalendarData = useCallback(async () => {
    try {
      const [evRes, subRes] = await Promise.all([
        api.get("/events", { params: { month, year } }),
        api.get("/subjects"),
      ]);
      setEvents(evRes.data.events || []);
      setSubjects(subRes.data.subjects || []);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load calendar events."));
    } finally {
      setLoading(false);
    }
  }, [month, year, toast]);

  useEffect(() => {
    fetchCalendarData();
  }, [fetchCalendarData]);

  // Build calendar cells (6 weeks x 7 days)
  const firstDayOfMonth = new Date(year, month, 1);
  const startOffset = firstDayOfMonth.getDay();
  const gridStartDate = new Date(year, month, 1 - startOffset);
  const cells = [];
  for (let i = 0; i < 42; i += 1) {
    const cellDate = new Date(gridStartDate);
    cellDate.setDate(gridStartDate.getDate() + i);
    cells.push({
      date: cellDate,
      key: formatDateKey(cellDate),
      inCurrentMonth: cellDate.getMonth() === month,
    });
  }

  const todayKey = formatDateKey(new Date());
  const eventsByDate = {};
  for (const ev of events) {
    const k = formatDateKey(ev.date);
    if (!eventsByDate[k]) eventsByDate[k] = [];
    eventsByDate[k].push(ev);
  }

  const selectedDayEvents = eventsByDate[selectedDateKey] || [];
  const monthLabel = currentDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  const openCreateModal = (dateKey = selectedDateKey) => {
    setEditingEvent(null);
    setForm({ ...EMPTY_FORM, date: dateKey });
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (ev) => {
    setEditingEvent(ev);
    setForm({
      title: ev.title || "",
      description: ev.description || "",
      type: ev.type || "Event",
      subject: ev.subject?._id || "",
      date: toInputDate(ev.date),
      time: ev.time || "09:00 AM",
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.title.trim() || !form.date) {
      setFormError("Title and date are required.");
      return;
    }

    try {
      setSaving(true);
      const payload = { ...form, title: form.title.trim(), subject: form.subject || null };
      if (editingEvent) {
        await api.put(`/events/${editingEvent._id}`, payload);
        toast.success("Event updated!");
      } else {
        await api.post("/events", payload);
        toast.success("Event added to calendar!");
      }
      setModalOpen(false);
      fetchCalendarData();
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
      await api.delete(`/events/${deleteTarget._id}`);
      toast.success("Event deleted.");
      setDeleteTarget(null);
      fetchCalendarData();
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
          <h1>Academic Calendar</h1>
          <p>Plan assignments, exams, deadlines, and personal reminders.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => openCreateModal()}>
          <Plus size={18} /> Add Event
        </button>
      </div>

      {loading ? (
        <Loader label="Loading your calendar..." />
      ) : (
        <div className="calendar-layout">
          {/* Month Grid */}
          <div className="panel">
            <div className="calendar-header">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                aria-label="Previous month"
              >
                <ChevronLeft size={18} />
              </button>

              <h2 style={{ fontSize: 20, fontWeight: 800 }}>{monthLabel}</h2>

              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    const now = new Date();
                    setCurrentDate(now);
                    setSelectedDateKey(formatDateKey(now));
                  }}
                >
                  Today
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                  aria-label="Next month"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="calendar-grid">
              {WEEKDAYS.map((day) => (
                <div className="calendar-weekday" key={day}>{day}</div>
              ))}

              {cells.map((cell) => {
                const dayEvents = eventsByDate[cell.key] || [];
                const isToday = cell.key === todayKey;
                const isSelected = cell.key === selectedDateKey;

                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => setSelectedDateKey(cell.key)}
                    className={`calendar-day ${!cell.inCurrentMonth ? "other-month" : ""} ${isToday ? "today" : ""} ${isSelected ? "selected" : ""}`}
                  >
                    <span className="calendar-day-num">{cell.date.getDate()}</span>
                    {dayEvents.length > 0 && (
                      <div className="calendar-dots">
                        {dayEvents.slice(0, 4).map((ev) => {
                          const meta = getEventColorMeta(ev);
                          return (
                            <span
                              key={ev._id}
                              className="calendar-dot"
                              style={{ background: meta.dot }}
                              title={ev.title}
                            />
                          );
                        })}
                        {dayEvents.length > 4 && (
                          <span style={{ fontSize: 9, color: "var(--text-subtle)", fontWeight: 700 }}>+{dayEvents.length - 4}</span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="calendar-legend">
              <span className="legend-item"><span className="calendar-dot" style={{ background: "#22C55E" }} /> Deadline (&gt;2 days)</span>
              <span className="legend-item"><span className="calendar-dot" style={{ background: "#EF4444" }} /> Urgent Deadline (≤2 days)</span>
              <span className="legend-item"><span className="calendar-dot" style={{ background: "#3B82F6" }} /> Event / Reminder</span>
              <span className="legend-item"><span className="calendar-dot" style={{ background: "#8B5CF6" }} /> Examination</span>
            </div>
          </div>

          {/* Selected Day Events Panel */}
          <div className="panel">
            <div className="panel-heading">
              <div>
                <h3>{formatDate(selectedDateKey)}</h3>
                <p>{selectedDayEvents.length} event{selectedDayEvents.length === 1 ? "" : "s"} scheduled</p>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => openCreateModal(selectedDateKey)}>
                <Plus size={14} /> Add
              </button>
            </div>

            {selectedDayEvents.length === 0 ? (
              <div className="empty-state" style={{ padding: "26px 12px" }}>
                <div className="empty-state-icon" style={{ width: 44, height: 44 }}>
                  <CalendarDays size={20} />
                </div>
                <h4>Free day!</h4>
                <p>No deadlines or exams scheduled for this date.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {selectedDayEvents.map((ev) => {
                  const meta = getEventColorMeta(ev);
                  return (
                    <div
                      key={ev._id}
                      style={{
                        padding: 14,
                        borderRadius: 13,
                        border: "1px solid var(--border)",
                        borderLeft: `4px solid ${meta.dot}`,
                        background: "#FCFBFE",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                        <div>
                          <span className="badge" style={{ background: meta.bg, color: meta.text, marginBottom: 6 }}>
                            {meta.label}
                          </span>
                          <strong style={{ display: "block", fontSize: 14 }}>{ev.title}</strong>
                        </div>
                        <div style={{ display: "flex", gap: 2 }}>
                          <button type="button" className="action-icon-btn" onClick={() => openEditModal(ev)} aria-label="Edit event">
                            <Pencil size={14} />
                          </button>
                          <button type="button" className="action-icon-btn danger" onClick={() => setDeleteTarget(ev)} aria-label="Delete event">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      {ev.description && (
                        <p style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 6, lineHeight: 1.45 }}>
                          {ev.description}
                        </p>
                      )}
                      <div style={{ display: "flex", gap: 10, marginTop: 8, fontSize: 11.5, color: "var(--text-subtle)" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          <Clock size={12} /> {ev.time}
                        </span>
                        {ev.subject && <span>· {ev.subject.name}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Event Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEvent ? "Edit Calendar Event" : "Add Calendar Event"}
      >
        {formError && <div className="form-error">{formError}</div>}
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Title *</label>
            <input
              className="form-control"
              placeholder="e.g. Mid-Sem Exam: Operating System"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Event Type</label>
              <select
                className="form-control"
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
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
                <option value="">General</option>
                {subjects.map((sub) => (
                  <option key={sub._id} value={sub._id}>{sub.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date *</label>
              <input
                type="date"
                className="form-control"
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>Time</label>
              <input
                className="form-control"
                placeholder="e.g. 09:30 AM"
                value={form.time}
                onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Room number, syllabus scope, or reminder notes..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? "Saving..." : editingEvent ? "Save Event" : "Add Event"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Event"
        message={`Remove "${deleteTarget?.title}" from your calendar?`}
      />
    </div>
  );
};

export default CalendarPage;
