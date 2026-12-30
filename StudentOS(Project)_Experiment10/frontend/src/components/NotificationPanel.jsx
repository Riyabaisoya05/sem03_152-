import { Bell, CheckCheck, Trash2, AlertTriangle, Clock, GraduationCap, Target, Info } from "lucide-react";
import { formatShortDate } from "../utils/helpers";

const getTypeIcon = (type) => {
  switch (type) {
    case "overdue":
      return <AlertTriangle size={16} color="#B91C1C" />;
    case "deadline":
      return <Clock size={16} color="#B4690E" />;
    case "exam":
      return <GraduationCap size={16} color="#7C5CD6" />;
    case "goal":
      return <Target size={16} color="#1F7A4D" />;
    default:
      return <Info size={16} color="#1D4ED8" />;
  }
};

const NotificationPanel = ({ notifications, unreadCount, onMarkRead, onMarkAllRead, onDelete, onClose }) => (
  <div className="notif-panel">
    <div className="notif-header">
      <div>
        <strong style={{ fontSize: 14 }}>Notifications</strong>
        <small style={{ display: "block", fontSize: 11, color: "var(--text-subtle)" }}>
          {unreadCount} unread reminder{unreadCount === 1 ? "" : "s"}
        </small>
      </div>
      {unreadCount > 0 && (
        <button type="button" className="btn-ghost" onClick={onMarkAllRead}>
          <CheckCheck size={14} /> Mark all
        </button>
      )}
    </div>

    <div className="notif-list">
      {notifications.length === 0 ? (
        <div className="empty-state" style={{ padding: "28px 16px" }}>
          <div className="empty-state-icon" style={{ width: 42, height: 42 }}>
            <Bell size={18} />
          </div>
          <h4>All caught up!</h4>
          <p style={{ marginBottom: 0 }}>No upcoming alerts right now.</p>
        </div>
      ) : (
        notifications.map((item) => (
          <div
            key={item._id}
            className={`notif-item ${!item.isRead ? "unread" : ""}`}
            onClick={() => !item.isRead && onMarkRead(item._id)}
            style={{ cursor: !item.isRead ? "pointer" : "default" }}
          >
            <div style={{ marginTop: 2 }}>{getTypeIcon(item.type)}</div>
            <div className="notif-item-body">
              <strong>{item.title}</strong>
              <p>{item.message}</p>
              <small style={{ color: "var(--text-subtle)", fontSize: 10.5, marginTop: 4, display: "block" }}>
                {formatShortDate(item.createdAt)}
              </small>
            </div>
            <button
              type="button"
              className="action-icon-btn danger"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item._id);
              }}
              aria-label="Delete notification"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))
      )}
    </div>

    <div style={{ padding: "8px 16px", borderTop: "1px solid var(--border)", textAlign: "right" }}>
      <button type="button" className="btn-ghost" onClick={onClose}>
        Close
      </button>
    </div>
  </div>
);

export default NotificationPanel;
