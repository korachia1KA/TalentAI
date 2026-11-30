import './EmptyState.css'

interface EmptyStateProps {
  titre: string
  description: string
}

export function EmptyState({ titre, description }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state__mark">—</div>
      <h3>{titre}</h3>
      <p>{description}</p>
    </div>
  )
}
