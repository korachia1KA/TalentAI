import './ScoreGauge.css'

interface ScoreGaugeProps {
  score: number // 0 a 100
  label?: string
}

export function ScoreGauge({ score, label = 'Score de compatibilite' }: ScoreGaugeProps) {
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  const couleur = score >= 70 ? 'var(--color-stamp-green)'
    : score >= 40 ? 'var(--color-stamp-amber)'
    : 'var(--color-stamp-red)'

  return (
    <div className="score-gauge">
      <svg viewBox="0 0 100 100" className="score-gauge__svg">
        <circle cx="50" cy="50" r={radius} className="score-gauge__track" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          className="score-gauge__value"
          style={{
            stroke: couleur,
            strokeDasharray: circumference,
            strokeDashoffset: offset
          }}
        />
        <text x="50" y="47" textAnchor="middle" className="score-gauge__number">
          {Math.round(score)}
        </text>
        <text x="50" y="63" textAnchor="middle" className="score-gauge__percent">
          / 100
        </text>
      </svg>
      <p className="score-gauge__label eyebrow">{label}</p>
    </div>
  )
}
