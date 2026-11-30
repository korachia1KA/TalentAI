// src/hooks/useCVExport.ts
import { useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export function useCVExport() {
    const cvRef = useRef<HTMLDivElement>(null);

    const exportCV = async (filename: string = 'CV_TalentAI.pdf'): Promise<boolean> => {
        if (!cvRef.current) {
            console.error('Référence CV non disponible');
            return false;
        }

        try {
            // 1. Capturer le contenu
            const canvas = await html2canvas(cvRef.current, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff',
                allowTaint: false,
                width: cvRef.current.scrollWidth,
                height: cvRef.current.scrollHeight,
                windowWidth: cvRef.current.scrollWidth,
                windowHeight: cvRef.current.scrollHeight,
            });

            // 2. ✅ Convertir en blob avec le bon format
            const pngBlob = await new Promise<Blob>((resolve) => {
                canvas.toBlob((blob) => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        // Fallback si toBlob échoue
                        const dataUrl = canvas.toDataURL('image/png');
                        const byteString = atob(dataUrl.split(',')[1]);
                        const arrayBuffer = new ArrayBuffer(byteString.length);
                        const uintArray = new Uint8Array(arrayBuffer);
                        for (let i = 0; i < byteString.length; i++) {
                            uintArray[i] = byteString.charCodeAt(i);
                        }
                        resolve(new Blob([uintArray], { type: 'image/png' }));
                    }
                }, 'image/png');
            });

            // 3. ✅ Lire le blob comme ArrayBuffer pour jsPDF
            const arrayBuffer = await pngBlob.arrayBuffer();
            const imgData = new Uint8Array(arrayBuffer);

            // 4. Créer le PDF avec l'image
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [canvas.width, canvas.height],
                hotfixes: ['px_scaling'],
            });

            // ✅ Utiliser addImage avec le bon format
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);

            // 5. Télécharger
            const pdfBlob = pdf.output('blob');
            const blobUrl = URL.createObjectURL(pdfBlob);
            
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            setTimeout(() => URL.revokeObjectURL(blobUrl), 100);

            console.log('✅ CV exporté avec succès');
            return true;

        } catch (error) {
            console.error('❌ Erreur lors de l\'export du CV:', error);
            return false;
        }
    };

    return { cvRef, exportCV };
}