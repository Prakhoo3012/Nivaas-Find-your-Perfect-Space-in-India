export default function Toggle({ on, onToggle }) {
  return (
    <button
      className={`up-toggle ${on ? "on" : "off"}`}
      onClick={onToggle}
      type="button"
    >
      <div className="up-toggle-knob" />
    </button>
  );
}
