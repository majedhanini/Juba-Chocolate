import "./ChocolateCard.css";

export default function ChocolateCard({
  item,
  match,
  qty,
  onAdd,
  onRemove,
  full,
  index = 0,
}) {
  return (
    <div
      className={`choco-card ${qty ? "on" : ""}`}
      style={{ "--delay": `${index * 0.08}s` }}
    >
      <div
        className="choco-img"
        style={{
          backgroundImage: `url(${item.image}), linear-gradient(160deg, #efe3d3, #dcc5ad)`,
        }}
      >
        <span className="match">{match}% match</span>
        {qty > 0 && <span className="qty-badge">×{qty}</span>}
      </div>

      <div className="choco-info">
        <span className="choco-type">{item.type} Chocolate</span>
        <h3>{item.name}</h3>
        <div className="tags">
          {item.flavors.map((f) => (
            <span key={f}>{f}</span>
          ))}
        </div>
        <div className="choco-bottom">
          <strong className="price">${item.price.toFixed(2)}</strong>
          <div className="stepper">
            <button
              onClick={onRemove}
              disabled={!qty}
              aria-label={`Remove one ${item.name}`}
            >
              −
            </button>
            <span>{qty}</span>
            <button
              onClick={onAdd}
              disabled={full}
              aria-label={`Add one ${item.name}`}
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
