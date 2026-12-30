const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="empty-state">
    {Icon && (
      <div className="empty-state-icon">
        <Icon size={24} />
      </div>
    )}
    <h4>{title}</h4>
    {description && <p>{description}</p>}
    {action}
  </div>
);

export default EmptyState;
