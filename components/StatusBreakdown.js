import { AIR_STATUS } from "../lib/brands";
import { statusCounts } from "../lib/directory";

export default function StatusBreakdown({ list }) {
  const counts = statusCounts(list);
  return (
    <ul className="status-breakdown">
      {Object.entries(AIR_STATUS).map(([key, status]) => (
        <li key={key}>
          <span>
            <i style={{ background: status.color }} />
            {status.label}
          </span>
          <strong>{(counts[key] || 0).toLocaleString("en-US")}</strong>
        </li>
      ))}
    </ul>
  );
}
