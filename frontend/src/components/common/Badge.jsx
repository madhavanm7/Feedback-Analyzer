const Badge = ({ variant = "default", children }) => {
  const variants = {
    default: "bg-dim text-paper",
    signal: "bg-signal text-ink",
    alert: "bg-alert text-paper",
    mute: "bg-gray-700 text-paper",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-semibold ${variants[variant]}`}>
      {children}
    </span>
  );
};

export default Badge;
