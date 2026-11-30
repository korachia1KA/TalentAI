from transformers import MarianMTModel, MarianTokenizer
import re
import torch


# ============================================================
# CONFIGURATION
# ============================================================

MODEL_NAME = "Helsinki-NLP/opus-mt-fr-en"

# Marian MT
MAX_INPUT_LENGTH = 400
MAX_OUTPUT_LENGTH = 512

# Nombre maximum de caractères dans un bloc
MAX_CHARS_PER_CHUNK = 900


# ============================================================
# CHARGEMENT DU MODÈLE
# ============================================================

print("Chargement du modèle de traduction...")

tokenizer = MarianTokenizer.from_pretrained(
    MODEL_NAME
)

model = MarianMTModel.from_pretrained(
    MODEL_NAME
)

model.eval()

print("Modèle de traduction chargé.")


# ============================================================
# NETTOYAGE AVANT TRADUCTION
# ============================================================

def clean_input(text: str) -> str:

    if not text:
        return ""

    # Normalisation des retours à la ligne
    text = text.replace("\r\n", "\n")
    text = text.replace("\r", "\n")

    # Normaliser les bullets
    text = text.replace("•", "-")
    text = text.replace("▪", "-")
    text = text.replace("●", "-")

    # Supprimer les lignes constituées uniquement de bullets
    text = re.sub(
        r"^\s*[-]+\s*$",
        "",
        text,
        flags=re.MULTILINE
    )

    # Espaces multiples
    text = re.sub(
        r"[ \t]+",
        " ",
        text
    )

    # Lignes vides multiples
    text = re.sub(
        r"\n{3,}",
        "\n\n",
        text
    )

    return text.strip()


# ============================================================
# NETTOYAGE APRÈS TRADUCTION
# ============================================================

def clean_translation(text: str) -> str:

    if not text:
        return ""

    # Caractère parasite observé avec Marian
    text = text.replace("的", "")

    # Caractères Unicode parasites
    text = text.replace("�", "")

    # Normalisation des bullets
    text = text.replace("•", "-")
    text = text.replace("▪", "-")
    text = text.replace("●", "-")

    # Supprimer les répétitions de bullets
    text = re.sub(
        r"(?:-\s*){3,}",
        "",
        text
    )

    # Espaces
    text = re.sub(
        r"[ \t]+",
        " ",
        text
    )

    # Lignes vides
    text = re.sub(
        r"\n{3,}",
        "\n\n",
        text
    )

    return text.strip()


# ============================================================
# DÉTECTION DES LIGNES QUI NE DOIVENT PAS ÊTRE TRADUITES
# ============================================================

def should_keep_original(line: str) -> bool:

    if not line or not line.strip():
        return True

    line = line.strip()

    # --------------------------------------------------------
    # Email
    # --------------------------------------------------------

    if re.search(
        r"[\w\.-]+@[\w\.-]+\.\w+",
        line
    ):
        return True

    # --------------------------------------------------------
    # URL / LinkedIn
    # --------------------------------------------------------

    if re.search(
        r"(https?://|www\.|linkedin\.com|github\.com)",
        line,
        re.IGNORECASE
    ):
        return True

    # --------------------------------------------------------
    # Téléphone
    # --------------------------------------------------------

    if re.search(
        r"\+?\d[\d\s().-]{7,}",
        line
    ):
        return True

    # --------------------------------------------------------
    # Lignes purement techniques
    # --------------------------------------------------------

    technical_keywords = [
        "Java",
        "Python",
        "C++",
        "C#",
        "JavaScript",
        "TypeScript",
        "SQL",
        "Spring Boot",
        "Spring",
        "Hibernate",
        "JPA",
        "Node.js",
        "Express",
        "Angular",
        "React",
        "HTML",
        "HTML5",
        "CSS",
        "CSS3",
        "Tailwind",
        "Docker",
        "Kubernetes",
        "AWS",
        "Azure",
        "GCP",
        "Git",
        "GitHub",
        "GitLab",
        "Jenkins",
        "Maven",
        "PostgreSQL",
        "MySQL",
        "MongoDB",
        "Redis",
        "Linux",
        "Bash",
        "REST",
        "REST APIs",
        "API",
        "TensorFlow",
        "PyTorch",
        "Scikit-Learn",
        "OpenCV",
        "Hugging Face",
        "Pandas",
        "NumPy",
        "Spark",
        "Terraform",
        "Prometheus",
        "Grafana",
        "MLflow",
        "Airflow"
    ]

    # Si la ligne est essentiellement une liste
    # de compétences techniques
    words = [
        w.strip(".,:;()[]")
        for w in line.split()
    ]

    technical_count = sum(
        1
        for word in words
        if word in technical_keywords
    )

    if len(words) > 0:
        ratio = technical_count / len(words)

        if technical_count >= 2 and ratio >= 0.25:
            return True

    # --------------------------------------------------------
    # Dates / années seules
    # --------------------------------------------------------

    if re.fullmatch(
        r"[\d\s\-–—|/]+",
        line
    ):
        return True

    return False


# ============================================================
# TRADUCTION D'UNE LIGNE
# ============================================================

def translate_line(line: str) -> str:

    if not line or not line.strip():
        return ""

    line = line.strip()

    # --------------------------------------------------------
    # Ne pas traduire les informations structurées
    # --------------------------------------------------------

    if should_keep_original(line):
        return line

    # --------------------------------------------------------
    # Tokenisation
    # --------------------------------------------------------

    inputs = tokenizer(
        line,
        return_tensors="pt",
        truncation=True,
        max_length=MAX_INPUT_LENGTH
    )

    # --------------------------------------------------------
    # Traduction
    # --------------------------------------------------------

    with torch.no_grad():

        translated = model.generate(
            **inputs,

            # IMPORTANT :
            # uniquement max_length
            max_length=MAX_OUTPUT_LENGTH,

            num_beams=5,

            early_stopping=True,

            no_repeat_ngram_size=3
        )

    result = tokenizer.decode(
        translated[0],
        skip_special_tokens=True
    )

    return clean_translation(result)


# ============================================================
# TRADUCTION D'UN PETIT BLOC
# ============================================================

def translate_chunk(text: str) -> str:

    if not text or not text.strip():
        return ""

    lines = [
        line.strip()
        for line in text.split("\n")
        if line.strip()
    ]

    translated_lines = []

    for line in lines:

        translated = translate_line(line)

        if translated:
            translated_lines.append(
                translated
            )

    return "\n".join(
        translated_lines
    )


# ============================================================
# DÉCOUPAGE DU CV
# ============================================================

def split_text(text: str):

    if not text or not text.strip():
        return []

    text = clean_input(text)

    lines = [
        line.strip()
        for line in text.split("\n")
        if line.strip()
    ]

    chunks = []
    current = ""

    for line in lines:

        # ----------------------------------------------------
        # Ajouter la ligne au morceau actuel
        # ----------------------------------------------------

        if not current:

            current = line

        else:

            candidate = (
                current
                + "\n"
                + line
            )

            if len(candidate) <= MAX_CHARS_PER_CHUNK:

                current = candidate

            else:

                chunks.append(current)

                current = line

    if current:
        chunks.append(current)

    return chunks


# ============================================================
# TRADUCTION COMPLÈTE
# ============================================================

def translate_to_english(text: str) -> str:

    if not text or not text.strip():
        return ""

    # --------------------------------------------------------
    # Pré-nettoyage
    # --------------------------------------------------------

    text = clean_input(text)

    # --------------------------------------------------------
    # Découpage
    # --------------------------------------------------------

    chunks = split_text(text)

    print(
        f"Nombre de morceaux : {len(chunks)}"
    )

    translated_chunks = []

    # --------------------------------------------------------
    # Traduction
    # --------------------------------------------------------

    for i, chunk in enumerate(
        chunks,
        start=1
    ):

        print(
            f"Traduction du morceau "
            f"{i}/{len(chunks)}..."
        )

        translated = translate_chunk(
            chunk
        )

        if translated:

            translated_chunks.append(
                translated
            )

    # --------------------------------------------------------
    # Reconstruction
    # --------------------------------------------------------

    result = "\n".join(
        translated_chunks
    )

    # --------------------------------------------------------
    # Nettoyage final
    # --------------------------------------------------------

    return clean_translation(result)