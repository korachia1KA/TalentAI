import './Loader.css'

export function Loader({ label = 'Chargement du dossier...' }: { label?: string }) {
  return (
    <div className="loader">
      <div className="loader__stamp" aria-hidden="true" />
      <p className="eyebrow">{label}</p>
    </div>
  )
}
