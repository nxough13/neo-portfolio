// Owner: Claude, see PLAN.md section 4.3
// Text with the chalk edge. Use size="lg" for the huge NEO, leave it out for normal titles.

export default function ChalkText({ as: Tag = 'span', size = 'md', style, children, ...rest }) {
  const filterId = size === 'lg' ? 'chalk-lg' : 'chalk'
  return (
    <Tag style={{ filter: `url(#${filterId})`, ...style }} {...rest}>
      {children}
    </Tag>
  )
}
