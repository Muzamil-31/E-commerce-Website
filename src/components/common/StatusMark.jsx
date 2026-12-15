import { motion } from "motion/react";
import "./StatusMark.css";

function StatusMark({
  status = "running",
  label = "Loading...",
  color = "var(--shopnest-icon, #171717)",
  size = 40,
  strokeWidth = 2,
  fontSize = 16,
  spinDuration = 1000,
  arcLength = 0.68,
}) {
  const radius = 9;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="status-mark" style={{ color, fontSize }}>
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        animate={{
          rotate: status === "running" ? 360 : 0,
        }}
        transition={{
          duration: spinDuration / 1000,
          repeat: status === "running" ? Infinity : 0,
          ease: "linear",
        }}
        aria-hidden="true"
      >
        <circle
          className="status-mark-track"
          cx="12"
          cy="12"
          r={radius}
          strokeWidth={strokeWidth}
        />

        <circle
          className="status-mark-ring"
          cx="12"
          cy="12"
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference * arcLength} ${circumference * (1 - arcLength)}`}
          strokeLinecap="round"
        />
      </motion.svg>

      {label && <span className="status-mark-label">{label}</span>}
    </div>
  );
}

export default StatusMark;
