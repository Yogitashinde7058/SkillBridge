export default function StatusBadge({ status }) {
  return (
    <span className={`booking-status ${status.toLowerCase()}`}>
      {status}
    </span>
  );
}