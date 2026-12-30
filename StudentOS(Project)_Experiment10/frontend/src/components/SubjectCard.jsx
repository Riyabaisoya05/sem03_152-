import { BookOpen, Pencil, Trash2, ArrowUpRight, User } from "lucide-react";
import ProgressBar from "./ProgressBar";

const SubjectCard = ({ subject, onOpen, onEdit, onDelete }) => {
  const accent = subject.color || "#A78BFA";

  return (
    <div className="subject-card" onClick={() => onOpen(subject)}>
      <div className="subject-accent-bar" style={{ background: accent }} />

      <div className="subject-card-head" style={{ marginTop: 4 }}>
        <div style={{ minWidth: 0 }}>
          <h3>{subject.name}</h3>
          <span
            className="subject-code"
            style={{ background: `${accent}20`, color: accent }}
          >
            {subject.code || "SUBJECT"} · {subject.semester || "Sem 3"}
          </span>
        </div>

        <div style={{ display: "flex", gap: 2 }} onClick={(e) => e.stopPropagation()}>
          <button type="button" className="action-icon-btn" onClick={() => onEdit(subject)} aria-label="Edit subject">
            <Pencil size={15} />
          </button>
          <button type="button" className="action-icon-btn danger" onClick={() => onDelete(subject)} aria-label="Delete subject">
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {subject.description && <p className="subject-desc">{subject.description}</p>}

      {subject.teacherName && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-subtle)" }}>
          <User size={13} /> {subject.teacherName}
        </div>
      )}

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 7 }}>
          <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Syllabus Progress</span>
          <strong style={{ color: "var(--text)" }}>{subject.completionPercentage || 0}%</strong>
        </div>
        <ProgressBar value={subject.completionPercentage || 0} color={accent} />
      </div>

      <div className="subject-footer">
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <BookOpen size={14} />
          {subject.totalUnits || 0} unit{subject.totalUnits === 1 ? "" : "s"} · {subject.completedTopics || 0}/{subject.totalTopics || 0} topics
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 3, color: "var(--primary-deep)", fontWeight: 700 }}>
          Open <ArrowUpRight size={14} />
        </span>
      </div>
    </div>
  );
};

export default SubjectCard;
