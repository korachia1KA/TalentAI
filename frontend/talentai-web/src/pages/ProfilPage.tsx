import { useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { mockAdministrateur, mockCandidat, mockRecruteur } from '@/data/mockProfils'
import type {
  DocumentProfil,
  Profil,
  ProfilBase,
  ProfilCandidat,
  ProfilRecruteur,
  TypeFichier
} from '@/types/profil.types'

const LIBELLE_ROLE: Record<string, string> = {
  CANDIDAT: 'Espace candidat',
  RECRUTEUR: 'Espace recruteur',
  ADMINISTRATEUR: 'Espace administrateur'
}

const LIBELLE_ETUDE: Record<string, string> = {
  BAC: 'Baccalauréat',
  BAC_PLUS_2: 'Bac +2',
  LICENCE: 'Licence',
  MASTER: 'Master',
  DOCTORAT: 'Doctorat'
}

const LIBELLE_EXPERIENCE: Record<string, string> = {
  DEBUTANT: 'Débutant',
  JUNIOR: 'Junior (1-3 ans)',
  CONFIRME: 'Confirmé (3-6 ans)',
  SENIOR: 'Senior (6-10 ans)',
  EXPERT: 'Expert (10 ans et plus)'
}

function formaterTaille(octets: number): string {
  if (octets < 1024) return `${octets} o`
  if (octets < 1024 * 1024) return `${Math.round(octets / 1024)} Ko`
  return `${(octets / (1024 * 1024)).toFixed(1)} Mo`
}

const carteCls =
  'rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]'
const labelCls = 'text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400'
const valeurCls = 'text-sm font-medium text-gray-900 dark:text-white'
const badgeVert =
  'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
const badgeOrange =
  'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
const badgeGris =
  'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'

function LigneInfo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-1 sm:gap-4 py-3 border-b border-gray-100 dark:border-gray-800 last:border-b-0">
      <dt className={labelCls}>{label}</dt>
      <dd className={valeurCls}>{children}</dd>
    </div>
  )
}

function CarteDocument({ document }: { document: DocumentProfil | null }) {
  const inputRef = useRef<HTMLInputElement>(null)
  if (!document) {
    return (
      <div
        onClick={() => inputRef.current?.click()}
        className="rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-white/[0.02] p-6 text-center cursor-pointer hover:border-blue-500 transition-colors"
      >
        <p className="text-sm text-gray-700 dark:text-gray-300">
          Glissez votre fichier ici ou <span className="text-blue-600 font-medium">parcourez</span>
        </p>
        <p className="mt-1 text-xs text-gray-400">Format PDF uniquement · 5 Mo maximum</p>
        <input ref={inputRef} type="file" accept="application/pdf" hidden />
      </div>
    )
  }
  return (
    <div className="flex items-center gap-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/[0.03] p-4 flex-wrap">
      <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-red-50 text-xs font-bold text-red-600 dark:bg-red-900/20">
        PDF
      </div>
      <div className="flex-1 min-w-[180px]">
        <p className="text-sm font-medium text-gray-900 dark:text-white">{document.nomOriginal}</p>
        <p className="text-xs text-gray-400">
          {formaterTaille(document.tailleOctets)} · déposé le{' '}
          {new Date(document.dateTeleversement).toLocaleDateString('fr-FR')}
        </p>
      </div>
      <span className={document.statutSecurite === 'SAIN' ? badgeVert : badgeOrange}>
        {document.statutSecurite === 'SAIN' ? 'Vérifié' : 'Analyse en cours'}
      </span>
      <button className="px-3 py-1 text-xs text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
        Remplacer
      </button>
    </div>
  )
}

function InfosPersonnelles({
  profil,
  onSave
}: {
  profil: ProfilBase
  onSave?: (champs: Partial<ProfilBase>) => void
}) {
  const [edition, setEdition] = useState(false)
  const [form, setForm] = useState({
    nom: profil.nom,
    prenom: profil.prenom,
    telephone: profil.telephone
  })

  const champ =
    'w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400/50'

  return (
    <div className={carteCls}>
      <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-gray-100 dark:border-gray-800">
        <div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 mb-2">
            Dossier personnel
          </span>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Informations personnelles
          </h2>
        </div>
        {!edition && (
          <button
            onClick={() => setEdition(true)}
            className="px-3 py-1.5 text-xs text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            Modifier
          </button>
        )}
      </div>

      <div className="p-6">
        {edition ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                Prénom
              </label>
              <input
                className={champ}
                value={form.prenom}
                onChange={(e) => setForm({ ...form, prenom: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                Nom
              </label>
              <input
                className={champ}
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                Téléphone
              </label>
              <input
                className={champ}
                value={form.telephone}
                onChange={(e) => setForm({ ...form, telephone: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                Adresse e-mail
              </label>
              <input
                className={`${champ} opacity-60 cursor-not-allowed`}
                value={profil.email}
                disabled
              />
            </div>
            <div className="sm:col-span-2 flex gap-2">
              <button
                onClick={() => {
                  onSave?.(form)
                  setEdition(false)
                }}
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Enregistrer
              </button>
              <button
                onClick={() => {
                  setForm({ nom: profil.nom, prenom: profil.prenom, telephone: profil.telephone })
                  setEdition(false)
                }}
                className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Annuler
              </button>
            </div>
          </div>
        ) : (
          <dl>
            <LigneInfo label="Prénom">{profil.prenom}</LigneInfo>
            <LigneInfo label="Nom">{profil.nom}</LigneInfo>
            <LigneInfo label="Adresse e-mail">{profil.email}</LigneInfo>
            <LigneInfo label="Téléphone">{profil.telephone}</LigneInfo>
            <LigneInfo label="Inscrit depuis le">
              {new Date(profil.dateInscription).toLocaleDateString('fr-FR')}
            </LigneInfo>
          </dl>
        )}
      </div>
    </div>
  )
}

function SectionCandidat({ profil }: { profil: ProfilCandidat }) {
  return (
    <>
      <div className={carteCls}>
        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 mb-2">
            Parcours
          </span>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Profil professionnel
          </h2>
        </div>
        <div className="p-6">
          <dl>
            <LigneInfo label="Niveau d'études">{LIBELLE_ETUDE[profil.niveauEtude]}</LigneInfo>
            <LigneInfo label="Niveau d'expérience">
              {LIBELLE_EXPERIENCE[profil.niveauExperience]}
            </LigneInfo>
            <LigneInfo label="Ville">
              {profil.adresse.ville}, {profil.adresse.pays}
            </LigneInfo>
            <LigneInfo label="Disponibilité">
              <span className={profil.disponible ? badgeVert : badgeGris}>
                {profil.disponible ? 'Disponible' : 'Non disponible'}
              </span>
            </LigneInfo>
          </dl>
        </div>
      </div>

      <div className={carteCls}>
        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 mb-2">
            Pièces jointes
          </span>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">Mes documents</h2>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Curriculum vitæ <span className="text-red-500">(obligatoire)</span>
            </p>
            <CarteDocument document={profil.cvPrincipal} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Lettre de motivation par défaut
            </p>
            <CarteDocument document={profil.lettreMotivationDefaut} />
          </div>
          <p className="rounded-lg bg-blue-50 dark:bg-blue-900/10 p-4 text-xs text-gray-500 dark:text-gray-400">
            Vos documents sont analysés automatiquement avant d'être acceptés : vérification du type
            réel du fichier et calcul d'une empreinte d'intégrité.
          </p>
        </div>
      </div>
    </>
  )
}

function SectionRecruteur({ profil }: { profil: ProfilRecruteur }) {
  const e = profil.entreprise
  return (
    <>
      <div className={carteCls}>
        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 mb-2">
            Fonction
          </span>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">Poste occupé</h2>
        </div>
        <div className="p-6">
          <dl>
            <LigneInfo label="Intitulé du poste">{profil.poste}</LigneInfo>
            <LigneInfo label="Compte vérifié">
              <span className={profil.verifieParAdmin ? badgeVert : badgeOrange}>
                {profil.verifieParAdmin ? 'Vérifié' : 'En attente de validation'}
              </span>
            </LigneInfo>
          </dl>
        </div>
      </div>

      <div className={carteCls}>
        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 mb-2">
            Organisation
          </span>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">Mon entreprise</h2>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-4 pb-4 flex-wrap">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white font-bold">
              {e.nom.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">{e.nom}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{e.secteurActivite}</p>
            </div>
            {e.verifiee && <span className={badgeVert}>Entreprise vérifiée</span>}
          </div>
          <dl>
            <LigneInfo label="Site web">
              <a href={e.siteWeb} target="_blank" rel="noreferrer" className="text-blue-600">
                {e.siteWeb}
              </a>
            </LigneInfo>
            <LigneInfo label="Registre de commerce">{e.numeroRegistreCommerce}</LigneInfo>
            <LigneInfo label="Description">{e.description}</LigneInfo>
          </dl>
        </div>
      </div>
    </>
  )
}

function SectionAdmin({ profil }: { profil: Extract<Profil, { role: 'ADMINISTRATEUR' }> }) {
  return (
    <div className={carteCls}>
      <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 mb-2">
          Habilitation
        </span>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Accès administrateur
        </h2>
      </div>
      <div className="p-6">
        <dl>
          <LigneInfo label="Niveau d'accès">
            <span className={badgeVert}>{profil.niveauAcces}</span>
          </LigneInfo>
          <LigneInfo label="Statut du compte">{profil.statut}</LigneInfo>
          <LigneInfo label="Identifiant technique">
            <span className="font-mono text-xs text-gray-500">{profil.id}</span>
          </LigneInfo>
        </dl>
        <p className="mt-5 rounded-lg bg-blue-50 dark:bg-blue-900/10 p-4 text-xs text-gray-500 dark:text-gray-400">
          Les droits d'administration sont attribués par un super-administrateur et ne peuvent pas
          être modifiés depuis cette page.
        </p>
      </div>
    </div>
  )
}

export default function ProfilPage() {
  const { role, userId, email, nom, prenom } = useAuth()
  const [profil, setProfil] = useState<Profil | null>(null)
  const [chargement, setChargement] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      const base = {
        id: userId ?? '00000000-0000-0000-0000-000000000000',
        email: email ?? '',
        nom: nom ?? '',
        prenom: prenom ?? ''
      }
      if (role === 'RECRUTEUR') setProfil({ ...mockRecruteur, ...base })
      else if (role === 'ADMINISTRATEUR') setProfil({ ...mockAdministrateur, ...base })
      else setProfil({ ...mockCandidat, ...base })
      setChargement(false)
    }, 250)
    return () => clearTimeout(timer)
  }, [role, userId, email, nom, prenom])

  const stats = useMemo(() => {
    if (!profil) return []
    if (profil.role === 'CANDIDAT') {
      const docs = [profil.cvPrincipal, profil.lettreMotivationDefaut].filter(Boolean).length
      return [
        { label: 'Profil complété', value: '100%', color: 'bg-blue-50 dark:bg-blue-900/20', tc: 'text-blue-600 dark:text-blue-400' },
        { label: 'Documents déposés', value: docs, color: 'bg-green-50 dark:bg-green-900/20', tc: 'text-green-600 dark:text-green-400' },
        { label: 'Disponibilité', value: profil.disponible ? 'Oui' : 'Non', color: 'bg-purple-50 dark:bg-purple-900/20', tc: 'text-purple-600 dark:text-purple-400' }
      ]
    }
    if (profil.role === 'RECRUTEUR') {
      return [
        { label: 'Compte vérifié', value: profil.verifieParAdmin ? 'Oui' : 'Non', color: 'bg-green-50 dark:bg-green-900/20', tc: 'text-green-600 dark:text-green-400' },
        { label: 'Entreprise', value: profil.entreprise.verifiee ? 'Vérifiée' : 'En attente', color: 'bg-blue-50 dark:bg-blue-900/20', tc: 'text-blue-600 dark:text-blue-400' }
      ]
    }
    return [
      { label: "Niveau d'accès", value: profil.niveauAcces, color: 'bg-purple-50 dark:bg-purple-900/20', tc: 'text-purple-600 dark:text-purple-400' },
      { label: 'Statut', value: profil.statut, color: 'bg-green-50 dark:bg-green-900/20', tc: 'text-green-600 dark:text-green-400' }
    ]
  }, [profil])

  if (chargement || !profil) {
    return <p className="text-gray-500 dark:text-gray-400 py-12">Chargement du dossier…</p>
  }

  const initiales = `${profil.prenom.charAt(0)}${profil.nom.charAt(0)}`.toUpperCase()

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mon profil</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {LIBELLE_ROLE[profil.role]} — gérez vos informations et vos documents.
          </p>
        </div>
      </div>

      <div className={`${carteCls} p-6 flex items-center gap-5 flex-wrap`}>
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white text-xl font-bold">
          {initiales}
        </span>
        <div className="flex-1 min-w-[200px]">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {profil.prenom} {profil.nom}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{profil.email}</p>
        </div>
        <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
          Dossier n° {profil.id.slice(0, 8).toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className={`${carteCls} p-5 flex items-center gap-4`}
          >
            <div className={`w-12 h-12 rounded-xl ${s.color} flex items-center justify-center flex-shrink-0`}>
              <span className={`text-lg font-bold ${s.tc}`}>
                {typeof s.value === 'string' ? s.value.charAt(0) : s.value}
              </span>
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{s.value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <InfosPersonnelles
        profil={profil}
        onSave={(champs) => setProfil({ ...profil, ...champs })}
      />

      {profil.role === 'CANDIDAT' && <SectionCandidat profil={profil} />}
      {profil.role === 'RECRUTEUR' && <SectionRecruteur profil={profil} />}
      {profil.role === 'ADMINISTRATEUR' && <SectionAdmin profil={profil} />}
    </div>
  )
}
