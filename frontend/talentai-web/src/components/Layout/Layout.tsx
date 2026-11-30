import type { ReactNode } from 'react'
import { Navbar } from './Navbar'
import './Layout.css'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="layout">
      <Navbar />
      <main className="layout__main">
        <div className="container">{children}</div>
      </main>
      <footer className="layout__footer">
        <div className="container">
          <span className="eyebrow">TalentAI — Dossier de recrutement multi-agents</span>
        </div>
      </footer>
    </div>
  )
}
