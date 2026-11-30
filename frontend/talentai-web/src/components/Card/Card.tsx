import type { ReactNode } from 'react'
import './Card.css'

interface CardProps {
  children: ReactNode
  tab?: string
  className?: string
}

export function Card({ children, tab, className = '' }: CardProps) {
  return (
    <div className={`card ${className}`}>
      {tab && <div className="card__tab">{tab}</div>}
      <div className="card__body">{children}</div>
    </div>
  )
}
