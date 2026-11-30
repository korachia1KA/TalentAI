// src/components/FileViewerModal.tsx
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { fileApi } from '@/api/fileApi'
import { 
    FaTimes, 
    FaDownload, 
    FaFilePdf, 
    FaFileImage, 
    FaFileAlt,
    FaSpinner,
    FaExpand,
    FaCompress,
    FaSearchPlus,
    FaSearchMinus,
    FaSyncAlt,
    FaPrint
} from 'react-icons/fa'

interface FileViewerModalProps {
    isOpen: boolean
    onClose: () => void
    fileId: string
    fileName: string
}

export function FileViewerModal({ isOpen, onClose, fileId, fileName }: FileViewerModalProps) {
    const [fileUrl, setFileUrl] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [zoom, setZoom] = useState(100)
    const [downloading, setDownloading] = useState(false)

    useEffect(() => {
        if (isOpen && fileId) {
            setLoading(true)
            fileApi.getFileHttpUrl(fileId)
                .then((url) => {
                    console.log('✅ URL:', url)
                    setFileUrl(url)
                    setLoading(false)
                })
                .catch((error) => {
                    console.error('❌ Erreur:', error)
                    setError('Impossible de charger le fichier')
                    setLoading(false)
                })
        }
    }, [isOpen, fileId])

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                onClose()
            }
        }
        document.addEventListener('keydown', handleEscape)
        return () => document.removeEventListener('keydown', handleEscape)
    }, [isOpen, onClose])

    // ✅ MÊME MÉTHODE DE TÉLÉCHARGEMENT QUE DANS ProfilePage
    const handleDownload = async () => {
        if (!fileId) return
        
        try {
            setDownloading(true)
            // Récupérer l'URL de téléchargement
            const url = await fileApi.getFileHttpUrl(fileId)
            
            // Télécharger en blob
            const response = await fetch(url)
            const blob = await response.blob()
            
            // Créer l'URL objet et télécharger
            const blobUrl = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = blobUrl
            link.download = fileName
            link.style.display = 'none'
            document.body.appendChild(link)
            link.click()
            
            // Nettoyer
            setTimeout(() => {
                document.body.removeChild(link)
                URL.revokeObjectURL(blobUrl)
            }, 100)
            
        } catch (error) {
            console.error('❌ Erreur téléchargement:', error)
        } finally {
            setDownloading(false)
        }
    }

    const toggleFullscreen = () => {
        setIsFullscreen(!isFullscreen)
    }

    const zoomIn = () => {
        setZoom(Math.min(zoom + 20, 200))
    }

    const zoomOut = () => {
        setZoom(Math.max(zoom - 20, 40))
    }

    const resetZoom = () => {
        setZoom(100)
    }

    if (!isOpen) return null

    const isPdf = fileName?.toLowerCase().includes('.pdf') || fileUrl?.toLowerCase().includes('.pdf')
    const isImage = fileName?.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp|svg)$/) || fileUrl?.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp|svg)$/)

    return createPortal(
        <div 
            className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-300 ${
                isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            style={{ background: 'rgba(0, 0, 0, 0.85)' }}
            onClick={onClose}
        >
            <div 
                className={`bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 ${
                    isFullscreen ? 'w-screen h-screen rounded-none' : 'w-full max-w-6xl max-h-[90vh]'
                }`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header - Design Pro */}
                <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white shadow-lg flex-shrink-0">
                            {isPdf ? (
                                <FaFilePdf className="w-5 h-5" />
                            ) : isImage ? (
                                <FaFileImage className="w-5 h-5" />
                            ) : (
                                <FaFileAlt className="w-5 h-5" />
                            )}
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">
                                {fileName}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                <span className="uppercase">{isPdf ? 'PDF Document' : isImage ? 'Image' : 'Fichier'}</span>
                                <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                                <span>{fileId?.substring(0, 8)}</span>
                            </p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-1">
                        {/* Outils de zoom (uniquement pour les images) */}
                        {isImage && (
                            <>
                                <button
                                    onClick={zoomOut}
                                    className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
                                    title="Zoom arrière"
                                >
                                    <FaSearchMinus className="w-4 h-4" />
                                </button>
                                <span className="text-xs font-mono text-gray-500 dark:text-gray-400 min-w-[40px] text-center">
                                    {zoom}%
                                </span>
                                <button
                                    onClick={zoomIn}
                                    className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
                                    title="Zoom avant"
                                >
                                    <FaSearchPlus className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={resetZoom}
                                    className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
                                    title="Réinitialiser le zoom"
                                >
                                    <FaSyncAlt className="w-4 h-4" />
                                </button>
                                <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />
                            </>
                        )}
                        
                        {/* Plein écran */}
                        <button
                            onClick={toggleFullscreen}
                            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
                            title={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
                        >
                            {isFullscreen ? (
                                <FaCompress className="w-4 h-4" />
                            ) : (
                                <FaExpand className="w-4 h-4" />
                            )}
                        </button>

                        {/* Imprimer (uniquement pour PDF) */}
                        {isPdf && (
                            <button
                                onClick={() => window.print()}
                                className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
                                title="Imprimer"
                            >
                                <FaPrint className="w-4 h-4" />
                            </button>
                        )}

                        <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />

                        {/* ✅ UN SEUL BOUTON DE TÉLÉCHARGEMENT */}
                        <button
                            onClick={handleDownload}
                            disabled={downloading}
                            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-sm font-medium rounded-xl shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 flex items-center gap-2"
                        >
                            {downloading ? (
                                <>
                                    <FaSpinner className="w-4 h-4 animate-spin" />
                                    Téléchargement...
                                </>
                            ) : (
                                <>
                                    <FaDownload className="w-4 h-4" />
                                    Télécharger
                                </>
                            )}
                        </button>

                        {/* Fermer */}
                        <button
                            onClick={onClose}
                            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all ml-1"
                        >
                            <FaTimes className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Body - Viewer */}
                <div 
                    className={`bg-gray-100 dark:bg-gray-950 flex items-center justify-center transition-all duration-300 ${
                        isFullscreen ? 'h-[calc(100vh-80px)]' : 'h-[70vh]'
                    }`}
                >
                    {loading ? (
                        <div className="flex flex-col items-center justify-center gap-4">
                            <FaSpinner className="w-10 h-10 text-blue-500 animate-spin" />
                            <span className="text-gray-500 dark:text-gray-400 font-medium">Chargement du document...</span>
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center gap-4">
                            <div className="w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                                <FaFileAlt className="w-10 h-10 text-red-500" />
                            </div>
                            <span className="text-red-500 font-medium">{error}</span>
                            <button
                                onClick={() => {
                                    setLoading(true)
                                    setError(null)
                                    fileApi.getFileHttpUrl(fileId)
                                        .then((url) => {
                                            setFileUrl(url)
                                            setLoading(false)
                                        })
                                        .catch(() => {
                                            setError('Impossible de charger le fichier')
                                            setLoading(false)
                                        })
                                }}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all"
                            >
                                <FaSyncAlt className="w-4 h-4 inline mr-2" />
                                Réessayer
                            </button>
                        </div>
                    ) : fileUrl ? (
                        <div className="w-full h-full flex items-center justify-center p-4">
                            {isPdf ? (
                                <object
                                    data={fileUrl}
                                    type="application/pdf"
                                    className="w-full h-full"
                                    style={{ width: '100%', height: '100%' }}
                                >
                                    <iframe
                                        src={fileUrl}
                                        className="w-full h-full rounded-xl bg-white dark:bg-gray-800 shadow-lg"
                                        title={fileName}
                                        sandbox="allow-scripts allow-same-origin allow-modals allow-popups allow-forms"
                                        allowFullScreen
                                    />
                                </object>
                            ) : isImage ? (
                                <img
                                    src={fileUrl}
                                    alt={fileName}
                                    className="max-w-full max-h-full object-contain rounded-xl shadow-lg transition-transform duration-300"
                                    style={{ transform: `scale(${zoom / 100})` }}
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center gap-4 p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                                    <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                                        <FaFileAlt className="w-12 h-12 text-gray-400 dark:text-gray-500" />
                                    </div>
                                    <p className="text-gray-500 dark:text-gray-400 text-center">
                                        Aperçu non disponible pour ce type de fichier
                                    </p>
                                    <button
                                        onClick={handleDownload}
                                        disabled={downloading}
                                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all flex items-center gap-2"
                                    >
                                        {downloading ? (
                                            <>
                                                <FaSpinner className="w-4 h-4 animate-spin" />
                                                Téléchargement...
                                            </>
                                        ) : (
                                            <>
                                                <FaDownload className="w-4 h-4" />
                                                Télécharger
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center gap-4">
                            <div className="w-20 h-20 rounded-full bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center">
                                <FaFileAlt className="w-10 h-10 text-yellow-500" />
                            </div>
                            <span className="text-gray-500 dark:text-gray-400">Aucune URL disponible</span>
                        </div>
                    )}
                </div>

                {/* Footer - Infos et navigation */}
                <div className="flex items-center justify-between px-6 py-3 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                        <span>ID: <span className="font-mono">{fileId?.substring(0, 12)}</span></span>
                        <span className="w-px h-4 bg-gray-300 dark:bg-gray-600" />
                        <span>⌨️ <kbd className="px-2 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-xs font-mono">ESC</kbd> pour fermer</span>
                        {isImage && (
                            <>
                                <span className="w-px h-4 bg-gray-300 dark:bg-gray-600" />
                                <span>🖱️ <kbd className="px-2 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-xs font-mono">Ctrl+</kbd> zoom</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-1.5 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition-colors"
                        >
                            Fermer
                        </button>
                        {/* ✅ UN SEUL BOUTON DE TÉLÉCHARGEMENT DANS LE FOOTER */}
                        <button
                            onClick={handleDownload}
                            disabled={downloading}
                            className="px-4 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all flex items-center gap-2 shadow-md disabled:opacity-50"
                        >
                            {downloading ? (
                                <>
                                    <FaSpinner className="w-3.5 h-3.5 animate-spin" />
                                    Téléchargement...
                                </>
                            ) : (
                                <>
                                    <FaDownload className="w-3.5 h-3.5" />
                                    Télécharger
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    )
}