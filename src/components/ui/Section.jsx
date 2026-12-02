// Owner: Claude, see PLAN.md sections 5 and 7
// One full-screen section. Children are positioned inside the 1920x1024 design canvas (.stage-box).

export default function Section({ id, label, children }) {
  return (
    <section id={id} aria-label={label} className="section">
      <div className="stage-box">{children}</div>
    </section>
  )
}
