import type { StatutCandidature } from '@/types/candidature.types'
import './StatusStamp.css'

const CONFIG: Record<StatutCandidature, { label: string; className: string; rotation: string }> = {
  EN_ATTENTE: { label: 'En attente', className: 'stamp--amber', rotation: '-3deg' },
  ENTRETIEN: { label: 'Entretien', className: 'stamp--teal', rotation: '2deg' },
  ACCEPTE: { label: 'Accepte', className: 'stamp--green', rotation: '-2deg' },
  REFUSE: { label: 'Refuse', className: 'stamp--red', rotation: '3deg' }
}

export function StatusStamp({ statut }: { statut: StatutCandidature }) {
  const config = CONFIG[statut]
  return (
    <span
      className={`stamp ${config.className}`}
      style={{ '--stamp-rotation': config.rotation } as React.CSSProperties}
    >
      {config.label}
    </span>
  )
}
