export const getInitials = (name = "Student") => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "S";
};

export const formatDate = (dateValue, options = {}) => {
  if (!dateValue) return "—";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  });
};

export const formatShortDate = (dateValue) => {
  if (!dateValue) return "—";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

export const toInputDate = (dateValue = new Date()) => {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const formatDateKey = (date = new Date()) => toInputDate(date);

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

export const isOverdue = (dateValue, status) => {
  if (!dateValue || status === "Completed") return false;
  const due = new Date(dateValue);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
};

export const getEventColorMeta = (event) => {
  if (!event) return { key: "blue", label: "Event", bg: "#DBEAFE", text: "#1D4ED8", dot: "#3B82F6" };

  if (event.type === "Exam") {
    return { key: "purple", label: "Exam", bg: "#EDE9FE", text: "#6D28D9", dot: "#8B5CF6" };
  }

  if (event.type === "Deadline") {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDay = new Date(event.date);
    eventDay.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((eventDay - today) / (1000 * 60 * 60 * 24));
    if (diffDays <= 2) {
      return { key: "red", label: "Urgent Deadline", bg: "#FEE2E2", text: "#B91C1C", dot: "#EF4444" };
    }
    return { key: "green", label: "Deadline", bg: "#DCFCE7", text: "#15803D", dot: "#22C55E" };
  }

  return { key: "blue", label: event.type || "Event", bg: "#DBEAFE", text: "#1D4ED8", dot: "#3B82F6" };
};

export const SUBJECT_COLORS = [
  "#A78BFA",
  "#F472B6",
  "#34D399",
  "#F59E0B",
  "#60A5FA",
  "#FB7185",
  "#818CF8",
  "#2DD4BF",
];
