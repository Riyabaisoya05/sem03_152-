import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  BookOpen,
  CalendarDays,
  Flame,
  Target,
  BarChart3,
  BrainCircuit,
  Settings,
  GraduationCap,
  LogOut,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getInitials } from "../utils/helpers";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/tasks", label: "My Tasks", icon: CheckSquare },
  { to: "/subjects", label: "Subjects", icon: BookOpen },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/habits", label: "Habits", icon: Flame },
  { to: "/goals", label: "Goals", icon: Target },
  { to: "/revision", label: "Smart Revision", icon: BrainCircuit },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];

const Sidebar = ({ isOpen, onClose, onLogout }) => {
  const { user } = useAuth();

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? "open" : ""}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="brand" style={{ justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="brand-icon">
              <GraduationCap size={24} />
            </div>
            <div>
              <h2>StudentOS</h2>
              <span>STUDY SMARTER</span>
            </div>
          </div>
          {isOpen && (
            <button type="button" className="action-icon-btn" onClick={onClose} aria-label="Close menu">
              <X size={18} />
            </button>
          )}
        </div>

        <div className="menu-label">MENU</div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="motivation-card">
            <span>✨ DAILY REMINDER</span>
            <p>Small steps every day lead to big achievements.</p>
          </div>

          <NavLink
            to="/profile"
            onClick={onClose}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Settings size={18} />
            <span>Profile & Settings</span>
          </NavLink>

          <div className="sidebar-profile">
            <div className="avatar" style={{ background: user?.avatarColor || "#FBCFE8" }}>
              {getInitials(user?.name)}
            </div>
            <div className="sidebar-profile-info">
              <strong>{user?.name || "Student"}</strong>
              <small>{user?.semester || "Student Account"}</small>
            </div>
            <button
              type="button"
              className="logout-icon-btn"
              onClick={onLogout}
              title="Log out"
              aria-label="Log out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
