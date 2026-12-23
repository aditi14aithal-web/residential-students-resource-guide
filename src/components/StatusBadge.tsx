export default function StatusBadge({ children }: { children: string }) {
  return <span className={`status-badge status-${children.toLowerCase().replace(/\s+/g, '-')}`}>{children}</span>
}
