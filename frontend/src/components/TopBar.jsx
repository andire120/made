export default function TopBar({ title, right }) {
  return (
    <div className="topbar">
      <span className="stamp-dot" />
      <h1>{title}</h1>
      <div className="spacer" />
      {right}
    </div>
  )
}
