const ProgressBar = ({ value = 0, color = "#A78BFA", size = "md" }) => {
  const safeValue = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div className={`progress-track ${size}`}>
      <div
        className="progress-fill"
        style={{ width: `${safeValue}%`, background: color }}
      />
    </div>
  );
};

export default ProgressBar;
