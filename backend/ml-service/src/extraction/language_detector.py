from langdetect import detect, LangDetectException


def detect_language(text: str) -> str:
    """
    Détecte automatiquement la langue du texte.

    Retourne :
        "fr" pour français
        "en" pour anglais
        "unknown" si la détection échoue
    """

    if not text or len(text.strip()) < 20:
        return "unknown"

    try:
        language = detect(text)

        if language == "fr":
            return "fr"

        if language == "en":
            return "en"

        return language

    except LangDetectException:
        return "unknown"