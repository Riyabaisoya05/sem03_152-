const ChartCard = ({ title, subtitle, action, className = "", children }) => (
  <div className={`panel ${className}`}>
    <div className="panel-heading">
      <div>
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
    {children}
  </div>
);

export default ChartCard;
