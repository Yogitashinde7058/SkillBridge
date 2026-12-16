export default function WalletCard({
  title,
  value,
  icon: Icon,
  color
}) {
  return (
    <div className="wallet-card">
      <div className={`wallet-icon ${color}`}>
        <Icon size={26} />
      </div>

      <div>
        <p>{title}</p>
        <h2>{value}</h2>
        <small>Credits</small>
      </div>
    </div>
  );
}