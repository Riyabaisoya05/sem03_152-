import ProgressBar from "./ProgressBar";

const COLOR_MAP = {
  purple: "#A78BFA",
  pink: "#EC4899",
  orange: "#F59E0B",
  green: "#5CB88A",
  blue: "#3B82F6",
};

const StatCard = ({ title, value, suffix, note, icon: Icon, tone = "purple", progress, children }) => (
  <div className="stat-card">
    <div className="stat-top">
      <span>{title}</span>
      {Icon && (
        <span className={`stat-icon ${tone}`}>
          <Icon size={18} />
        </span>
      )}
    </div>
    <div className="stat-value">
      {value}
      {suffix ? <small> {suffix}</small> : null}
    </div>
    {note && <p className="stat-note">{note}</p>}
    {progress !== undefined && <ProgressBar value={progress} color={COLOR_MAP[tone] || "#A78BFA"} size="sm" />}
    {children}
  </div>
);

export default StatCard;
