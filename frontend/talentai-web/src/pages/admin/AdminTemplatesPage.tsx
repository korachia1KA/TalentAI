// src/pages/admin/AdminTemplatesPage.tsx

import { useEffect, useState } from 'react'
import { templateApi } from '@/api/templateApi'
import { extraireMessageErreur } from '@/api/client'
import { Loader } from '@/components/Loader/Loader'
import { TYPES_NOTIFICATION_LABELS, type TypeNotification } from '@/types/notification.types'
import type { TemplateDTO } from '@/types/template.types'
import Editor from 'react-simple-code-editor'
import { highlight, languages } from 'prismjs/components/prism-core'
import 'prismjs/components/prism-markup'
import 'prismjs/themes/prism-tomorrow.css'
import 'prismjs/themes/prism.css'

const highlightHtml = (code: string) => {
  return highlight(code, languages.markup, 'markup')
}

const TYPES_DISPLAY = Object.entries(TYPES_NOTIFICATION_LABELS) as [TypeNotification, string][]

export function AdminTemplatesPage() {
  const [templates, setTemplates] = useState<TemplateDTO[] | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateDTO | null>(null)
  const [editedHtml, setEditedHtml] = useState('')
  const [editedSujet, setEditedSujet] = useState('')
  const [previewHtml, setPreviewHtml] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [chargement, setChargement] = useState(false)
  const [sauvegardeEnCours, setSauvegardeEnCours] = useState(false)
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const checkTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'))
    }
    checkTheme()
    const observer = new MutationObserver(checkTheme)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  function chargerTemplates() {
    templateApi.listerTous()
      .then(setTemplates)
      .catch((err) => setErreur(extraireMessageErreur(err)))
  }

  useEffect(() => {
    chargerTemplates()
  }, [])

  function handleSelectTemplate(template: TemplateDTO) {
    setSelectedTemplate(template)
    setEditedHtml(template.corpsHtml)
    setEditedSujet(template.sujet)
    setShowPreview(false)
    setPreviewHtml('')
  }

  function handlePreview() {
    if (!selectedTemplate) {
      setErreur("Veuillez sélectionner un template")
      return
    }
    setChargement(true)
    setErreur(null)
    templateApi.previewTemplate({
      htmlContent: editedHtml,
      contexte: {}
    })
      .then((html) => {
        setPreviewHtml(html)
        setShowPreview(true)
      })
      .catch((err) => setErreur(extraireMessageErreur(err)))
      .finally(() => setChargement(false))
  }

  async function handleSave() {
    if (!selectedTemplate) return
    setSauvegardeEnCours(true)
    setErreur(null)

    try {
      await templateApi.modifier(selectedTemplate.id, {
        type: selectedTemplate.type,
        sujet: editedSujet,
        corpsHtml: editedHtml,
        variablesRequises: selectedTemplate.variablesRequises,
        langue: selectedTemplate.langue
      })
      chargerTemplates()
      setShowPreview(false)
    } catch (err) {
      setErreur(extraireMessageErreur(err))
    } finally {
      setSauvegardeEnCours(false)
    }
  }

  async function handleToggleActif(template: TemplateDTO) {
    try {
      await templateApi.toggleActif(template.id)
      chargerTemplates()
    } catch (err) {
      setErreur(extraireMessageErreur(err))
    }
  }

  function formatDate(dateString?: string): string {
    if (!dateString) return 'N/A'
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return 'N/A'
    }
  }

  if (erreur) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900">
        <p className="text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-6 py-4 rounded-lg border border-red-200 dark:border-red-800">
          {erreur}
        </p>
      </div>
    )
  }

  if (!templates) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader label="Chargement des templates..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-1 pb-1.5 px-6 transition-colors duration-200">
      <div className="mb-3.5">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Gestion des templates d'emails
        </h1>
      </div>
      <div className="max-w-7xl mx-auto" style={{ height: 'calc(100vh - 210px)' }}>
        <div className="grid grid-cols-12 gap-6 h-full">
          {/* Colonne de gauche : liste des templates avec scroll */}
          <div className="col-span-3 h-full flex flex-col">
            <div className="flex-1 flex flex-col bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex items-center justify-between flex-shrink-0">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Templates
                </span>
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {templates.length}
                </span>
              </div>
              {/* Conteneur avec scroll */}
              <div 
                className="flex-1 overflow-y-auto p-2 space-y-1"
                style={{ maxHeight: 'calc(100vh - 210px)' }}
              >
                {templates.map((template) => (
                  <div
                    key={template.id}
                    onClick={() => handleSelectTemplate(template)}
                    className={`
                      p-3 rounded-lg cursor-pointer transition-all duration-200
                      border-2
                      ${
                        selectedTemplate?.id === template.id
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 shadow-md'
                          : 'border-gray-200 dark:border-gray-600 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                      }
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {TYPES_NOTIFICATION_LABELS[template.type] || template.type}
                      </span>
                      <span
                        className={`
                          inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium flex-shrink-0 ml-2
                          ${
                            template.actif
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400'
                          }
                        `}
                      >
                        {template.actif ? 'Actif' : 'Inactif'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 font-mono">
                        {template.id.slice(0, 8)}...
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleToggleActif(template)
                        }}
                        className={`
                          text-[10px] px-2 py-0.5 rounded transition-colors flex-shrink-0 ml-2
                          ${
                            template.actif
                              ? 'text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300'
                              : 'text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300'
                          }
                        `}
                      >
                        {template.actif ? 'Désactiver' : 'Activer'}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {template.variablesRequises.slice(0, 3).map((v) => (
                        <span key={v} className="text-[8px] font-mono bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-400 px-1 rounded border border-indigo-200 dark:border-indigo-800">
                          {'{{'+v+'}}'}
                        </span>
                      ))}
                      {template.variablesRequises.length > 3 && (
                        <span className="text-[8px] text-gray-400">+{template.variablesRequises.length-3}</span>
                      )}
                    </div>
                    <div className="flex justify-between text-[8px] text-gray-400 dark:text-gray-500 mt-1">
                      <span>Créé: {formatDate(template.createdAt)}</span>
                      <span>Modifié: {formatDate(template.updatedAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Colonne de droite : éditeur + aperçu en deux colonnes */}
          <div className="col-span-9 h-full flex flex-col min-h-0">
            <div className="flex-1 flex flex-col bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden min-h-0">
              {/* En-tête avec dropdown */}
              <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex items-center justify-between gap-4 flex-shrink-0">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">
                    Édition:
                  </span>
                  <select
                    value={selectedTemplate?.id || ''}
                    onChange={(e) => {
                      const tmpl = templates.find(t => t.id === e.target.value)
                      if (tmpl) handleSelectTemplate(tmpl)
                    }}
                    className="
                      flex-1 min-w-0 px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600
                      rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                      focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
                      transition-colors duration-200
                      cursor-pointer
                    "
                  >
                    <option value="">Sélectionner un template</option>
                    {templates.map(t => (
                      <option key={t.id} value={t.id}>
                        {TYPES_NOTIFICATION_LABELS[t.type] || t.type}
                      </option>
                    ))}
                  </select>
                  {selectedTemplate && (
                    <span className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">
                      {selectedTemplate.id.slice(0, 8)}...
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={handleSave}
                    disabled={sauvegardeEnCours || !selectedTemplate}
                    className="
                      px-4 py-1.5 text-sm font-medium text-white
                      bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600
                      rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed
                      transition-colors duration-200
                    "
                  >
                    {sauvegardeEnCours ? '...' : '💾 Sauvegarder'}
                  </button>
                </div>
              </div>

              {/* Corps : deux colonnes (éditeur + aperçu) */}
              <div className="flex-1 flex flex-row min-h-0">
                {/* Éditeur (colonne gauche) */}
                <div className="flex-1 flex flex-col border-r border-gray-200 dark:border-gray-700 p-3 min-w-0 min-h-0">
                  {selectedTemplate ? (
                    <>
                      {/* Sujet */}
                      <div className="mb-2 flex-shrink-0">
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Sujet
                        </label>
                        <input
                          type="text"
                          value={editedSujet}
                          onChange={(e) => setEditedSujet(e.target.value)}
                          className="
                            w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600
                            rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                            focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500
                            transition-colors duration-200
                          "
                        />
                      </div>

                      {/* Variables */}
                      <div className="mb-2 flex-shrink-0">
                        <div className="flex flex-wrap gap-1">
                          {selectedTemplate.variablesRequises.map((v) => (
                            <span key={v} className="text-[10px] font-mono bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-400 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
                              {'{{'+v+'}}'}
                            </span>
                          ))}
                          <span className="text-[10px] font-mono bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-400 px-2 py-0.5 rounded border border-purple-200 dark:border-purple-800">
                            {'{{unsubscribe_link}}'}
                          </span>
                        </div>
                      </div>

                      {/* Éditeur avec conteneur de défilement */}
                      <div className="flex-1 min-h-0 border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                        <div className="h-full w-full overflow-auto">
                          <Editor
                            value={editedHtml}
                            onValueChange={(code) => setEditedHtml(code)}
                            highlight={highlightHtml}
                            padding={12}
                            style={{
                              fontFamily: '"Fira Code", "Fira Mono", monospace',
                              fontSize: 13,
                              lineHeight: 1.6,
                              backgroundColor: isDark ? '#1e1e1e' : '#ffffff',
                              color: isDark ? '#d4d4d4' : '#383a42',
                              whiteSpace: 'pre-wrap',
                              wordWrap: 'break-word',
                              height: 'auto',
                              minHeight: '100%',
                              overflow: 'visible',
                            }}
                            textareaStyle={{
                              outline: 'none',
                              fontFamily: '"Fira Code", "Fira Mono", monospace',
                              fontSize: 13,
                              lineHeight: 1.6,
                              color: isDark ? '#d4d4d4' : '#383a42',
                              whiteSpace: 'pre-wrap',
                              wordWrap: 'break-word',
                              height: 'auto',
                              minHeight: '100%',
                              overflow: 'visible',
                            }}
                            className="editor-simple"
                          />
                        </div>
                      </div>

                      {erreur && (
                        <p className="text-xs text-red-600 dark:text-red-400 mt-1">{erreur}</p>
                      )}
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-500 dark:text-gray-400">
                      <p className="text-sm">Sélectionnez un template</p>
                    </div>
                  )}
                </div>

                {/* Aperçu (colonne droite) */}
                <div className="flex-1 flex flex-col p-3 min-w-0 min-h-0">
                  <div className="flex items-center justify-between mb-2 flex-shrink-0">
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Aperçu</span>
                    <button
                      onClick={handlePreview}
                      disabled={chargement || !selectedTemplate}
                      className="
                        px-3 py-1 text-xs font-medium rounded-lg
                        bg-gray-100 text-gray-700 hover:bg-gray-200
                        dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600
                        disabled:opacity-50 disabled:cursor-not-allowed
                        transition-colors duration-200
                      "
                    >
                      {chargement ? '...' : '🔄 Aperçu'}
                    </button>
                  </div>
                  <div className="flex-1 min-h-0 border border-gray-300 dark:border-gray-600 rounded-lg overflow-auto bg-white dark:bg-gray-900">
                    {selectedTemplate && showPreview ? (
                      <div className="p-4" dangerouslySetInnerHTML={{ __html: previewHtml }} />
                    ) : selectedTemplate ? (
                      <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                        <p className="text-sm">Cliquez sur "Aperçu"</p>
                        <p className="text-xs mt-1 text-gray-400 dark:text-gray-500">
                          Les variables seront remplacées par des exemples
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                        <p className="text-sm">Sélectionnez un template</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .editor-simple {
          display: block !important;
          height: auto !important;
          min-height: 100% !important;
        }
        .editor-simple > div {
          display: block !important;
          height: auto !important;
          min-height: 100% !important;
        }
        .editor-simple textarea {
          caret-color: ${isDark ? '#d4d4d4' : '#383a42'} !important;
          height: auto !important;
          min-height: 100% !important;
        }
        .editor-simple pre {
          height: auto !important;
          min-height: 100% !important;
          margin: 0 !important;
        }
        .editor-simple .token.tag {
          color: ${isDark ? '#e06c75' : '#e45649'} !important;
        }
        .editor-simple .token.attr-name {
          color: ${isDark ? '#d19a66' : '#c18401'} !important;
        }
        .editor-simple .token.attr-value {
          color: ${isDark ? '#98c379' : '#50a14f'} !important;
        }
        .editor-simple .token.string {
          color: ${isDark ? '#98c379' : '#50a14f'} !important;
        }
        .editor-simple .token.comment {
          color: ${isDark ? '#5c6370' : '#a0a1a7'} !important;
          font-style: italic !important;
        }
        .editor-simple .token.punctuation {
          color: ${isDark ? '#abb2bf' : '#383a42'} !important;
        }

        .overflow-auto::-webkit-scrollbar {
          width: 8px;
          height: 0px !important;
        }
        .overflow-auto::-webkit-scrollbar-track {
          background: ${isDark ? '#2d2d2d' : '#f0f0f0'};
          border-radius: 0 0 4px 4px;
        }
        .overflow-auto::-webkit-scrollbar-thumb {
          background: ${isDark ? '#555' : '#ccc'};
          border-radius: 4px;
        }
        .overflow-auto::-webkit-scrollbar-thumb:hover {
          background: ${isDark ? '#666' : '#aaa'};
        }
        .overflow-auto {
          scrollbar-width: thin;
          scrollbar-color: ${isDark ? '#555 #2d2d2d' : '#ccc #f0f0f0'};
        }
      `}</style>
    </div>
  )
}