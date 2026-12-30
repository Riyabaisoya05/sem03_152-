const Loader = ({ label = "Loading your workspace..." }) => (
  <div className="loader-wrap">
    <div className="spinner" />
    <span>{label}</span>
  </div>
);

export default Loader;
