from pathlib import Path
import re

import pymupdf
from docx import Document


# ============================================================
# CONFIGURATION
# ============================================================

# Un bloc qui occupe au moins 75 % de la largeur de la page
# est considéré comme "full-width".
FULL_WIDTH_THRESHOLD = 0.75

# Position minimale/maximale possible du séparateur.
MIN_SEPARATOR_RATIO = 0.20
MAX_SEPARATOR_RATIO = 0.80

# Nombre minimum de blocs dans chaque colonne.
MIN_BLOCKS_PER_COLUMN = 3

# Écart minimum entre les centres des deux colonnes.
MIN_CENTER_GAP_RATIO = 0.08

# Écart minimum réel entre les colonnes.
MIN_GAP_RATIO = 0.025

# Tolérance verticale pour considérer deux blocs comme
# appartenant à la même ligne.
Y_LINE_TOLERANCE = 4.0

# Tolérance utilisée pour identifier le header.
HEADER_TOLERANCE = 8.0


# ============================================================
# NETTOYAGE DU TEXTE
# ============================================================

def clean_block_text(text):
    """
    Nettoyage léger du texte extrait du PDF.

    On conserve :
    - accents
    - caractères Unicode
    - caractères spéciaux utiles au CV
    """

    if not text:
        return ""

    # Remplacer les espaces insécables
    text = text.replace("\xa0", " ")

    # Normaliser les espaces horizontaux
    text = re.sub(r"[ \t]+", " ", text)

    # Réduire les lignes vides multiples
    text = re.sub(r"\n{3,}", "\n\n", text)

    return text.strip()


# ============================================================
# RÉCUPÉRATION DES BLOCS PDF
# ============================================================

def get_valid_blocks(page):
    """
    Récupère les blocs textuels valides d'une page PDF.
    """

    raw_blocks = page.get_text("blocks")

    blocks = []

    for block in raw_blocks:

        if len(block) < 5:
            continue

        x0, y0, x1, y1, text = block[:5]

        text = clean_block_text(text)

        if not text:
            continue

        if x1 <= x0 or y1 <= y0:
            continue

        blocks.append({
            "x0": float(x0),
            "y0": float(y0),
            "x1": float(x1),
            "y1": float(y1),
            "text": text
        })

    return blocks


# ============================================================
# LARGEUR DU BLOC
# ============================================================

def block_width(block):
    return block["x1"] - block["x0"]


# ============================================================
# CENTRE X DU BLOC
# ============================================================

def block_center_x(block):
    return (
        block["x0"] + block["x1"]
    ) / 2.0


# ============================================================
# SÉPARATION FULL-WIDTH / BLOCS DE COLONNES
# ============================================================

def split_full_width_blocks(blocks, page_width):
    """
    Sépare :
        - les blocs qui occupent presque toute la largeur
        - les blocs potentiellement situés dans des colonnes
    """

    full_width = []
    column_blocks = []

    if page_width <= 0:
        return full_width, column_blocks

    for block in blocks:

        ratio = block_width(block) / page_width

        if ratio >= FULL_WIDTH_THRESHOLD:
            full_width.append(block)
        else:
            column_blocks.append(block)

    return full_width, column_blocks


# ============================================================
# CHEVAUCHEMENT VERTICAL
# ============================================================

def vertical_overlap_ratio(block1, block2):
    """
    Calcule le chevauchement vertical relatif entre deux blocs.
    """

    top = max(
        block1["y0"],
        block2["y0"]
    )

    bottom = min(
        block1["y1"],
        block2["y1"]
    )

    overlap = max(
        0.0,
        bottom - top
    )

    height1 = block1["y1"] - block1["y0"]
    height2 = block2["y1"] - block2["y0"]

    minimum_height = min(
        height1,
        height2
    )

    if minimum_height <= 0:
        return 0.0

    return overlap / minimum_height


# ============================================================
# GAP HORIZONTAL ENTRE DEUX GROUPES
# ============================================================

def calculate_gap(left_blocks, right_blocks):
    """
    Calcule l'espace horizontal entre les deux groupes.

    On utilise des percentiles afin d'éviter qu'un bloc
    exceptionnellement large influence complètement le résultat.
    """

    if not left_blocks or not right_blocks:
        return 0.0

    left_edges = sorted(
        block["x1"]
        for block in left_blocks
    )

    right_edges = sorted(
        block["x0"]
        for block in right_blocks
    )

    # Environ 90e percentile côté gauche
    left_index = max(
        0,
        int(len(left_edges) * 0.90) - 1
    )

    # Environ 10e percentile côté droit
    right_index = min(
        len(right_edges) - 1,
        int(len(right_edges) * 0.10)
    )

    left_edge = left_edges[left_index]
    right_edge = right_edges[right_index]

    gap = right_edge - left_edge

    return max(0.0, gap)


# ============================================================
# COUVERTURE VERTICALE
# ============================================================

def calculate_vertical_coverage(
    left_blocks,
    right_blocks
):
    """
    Mesure dans quelle proportion les deux groupes occupent
    une zone verticale commune.
    """

    if not left_blocks or not right_blocks:
        return 0.0

    left_top = min(
        block["y0"]
        for block in left_blocks
    )

    left_bottom = max(
        block["y1"]
        for block in left_blocks
    )

    right_top = min(
        block["y0"]
        for block in right_blocks
    )

    right_bottom = max(
        block["y1"]
        for block in right_blocks
    )

    common_top = max(
        left_top,
        right_top
    )

    common_bottom = min(
        left_bottom,
        right_bottom
    )

    common_height = max(
        0.0,
        common_bottom - common_top
    )

    total_top = min(
        left_top,
        right_top
    )

    total_bottom = max(
        left_bottom,
        right_bottom
    )

    total_height = total_bottom - total_top

    if total_height <= 0:
        return 0.0

    return common_height / total_height


# ============================================================
# RECOUVREMENT ENTRE LES DEUX COLONNES
# ============================================================

def calculate_overlap_ratio(
    left_blocks,
    right_blocks
):
    """
    Vérifie si les blocs des deux groupes se trouvent
    à des hauteurs similaires.

    Plus le résultat est proche de 1,
    plus les deux groupes fonctionnent comme deux colonnes.
    """

    if not left_blocks or not right_blocks:
        return 0.0

    # --------------------------------------------------------
    # Blocs gauche correspondant à un bloc droit
    # --------------------------------------------------------

    matched_left = 0

    for left in left_blocks:

        best_overlap = 0.0

        for right in right_blocks:

            overlap = vertical_overlap_ratio(
                left,
                right
            )

            best_overlap = max(
                best_overlap,
                overlap
            )

        if best_overlap >= 0.15:
            matched_left += 1

    left_ratio = (
        matched_left / len(left_blocks)
    )

    # --------------------------------------------------------
    # Blocs droit correspondant à un bloc gauche
    # --------------------------------------------------------

    matched_right = 0

    for right in right_blocks:

        best_overlap = 0.0

        for left in left_blocks:

            overlap = vertical_overlap_ratio(
                left,
                right
            )

            best_overlap = max(
                best_overlap,
                overlap
            )

        if best_overlap >= 0.15:
            matched_right += 1

    right_ratio = (
        matched_right / len(right_blocks)
    )

    return (
        left_ratio + right_ratio
    ) / 2.0


# ============================================================
# DÉTECTION DES DEUX COLONNES
# ============================================================

def detect_column_separator(
    blocks,
    page_width
):
    """
    Détecte automatiquement une séparation entre deux colonnes.

    Principe :

    1. Ignorer les blocs full-width.
    2. Trier les blocs selon leur centre X.
    3. Tester différentes séparations.
    4. Vérifier :
       - nombre de blocs
       - équilibre
       - distance entre les centres
       - gap horizontal
       - couverture verticale
       - chevauchement vertical
       - équilibre des hauteurs
    5. Calculer un score.
    6. Retourner le meilleur séparateur.
    """

    if not blocks:
        return None

    if page_width <= 0:
        return None

    # ========================================================
    # 1. GARDER LES BLOCS POTENTIELLEMENT EN COLONNES
    # ========================================================

    column_blocks = []

    for block in blocks:

        width = block_width(block)

        if width < page_width * FULL_WIDTH_THRESHOLD:
            column_blocks.append(block)

    minimum_blocks = (
        2 * MIN_BLOCKS_PER_COLUMN
    )

    if len(column_blocks) < minimum_blocks:
        return None

    # ========================================================
    # 2. TRI SELON LE CENTRE X
    # ========================================================

    sorted_blocks = sorted(
        column_blocks,
        key=lambda b: block_center_x(b)
    )

    centers = [
        block_center_x(block)
        for block in sorted_blocks
    ]

    candidates = []

    # ========================================================
    # 3. TESTER LES SÉPARATIONS
    # ========================================================

    for i in range(
        MIN_BLOCKS_PER_COLUMN,
        len(sorted_blocks) - MIN_BLOCKS_PER_COLUMN + 1
    ):

        left_blocks = sorted_blocks[:i]
        right_blocks = sorted_blocks[i:]

        # ----------------------------------------------------
        # Centres de part et d'autre de la séparation
        # ----------------------------------------------------

        left_center = centers[i - 1]
        right_center = centers[i]

        center_gap = (
            right_center - left_center
        )

        if center_gap <= 0:
            continue

        separator = (
            left_center + right_center
        ) / 2.0

        # ----------------------------------------------------
        # Position du séparateur
        # ----------------------------------------------------

        separator_ratio = (
            separator / page_width
        )

        if separator_ratio < MIN_SEPARATOR_RATIO:
            continue

        if separator_ratio > MAX_SEPARATOR_RATIO:
            continue

        # ----------------------------------------------------
        # Nombre minimum de blocs
        # ----------------------------------------------------

        if len(left_blocks) < MIN_BLOCKS_PER_COLUMN:
            continue

        if len(right_blocks) < MIN_BLOCKS_PER_COLUMN:
            continue

        # ----------------------------------------------------
        # Équilibre des deux groupes
        # ----------------------------------------------------

        total = (
            len(left_blocks)
            + len(right_blocks)
        )

        balance = (
            min(
                len(left_blocks),
                len(right_blocks)
            )
            / total
        )

        if balance < 0.20:
            continue

        # ----------------------------------------------------
        # GAP RÉEL
        # ----------------------------------------------------

        gap = calculate_gap(
            left_blocks,
            right_blocks
        )

        normalized_center_gap = (
            center_gap / page_width
        )

        # Si le gap réel est petit, les centres doivent
        # être très clairement séparés.
        if (
            gap < page_width * MIN_GAP_RATIO
            and normalized_center_gap < 0.08
        ):
            continue

        # ----------------------------------------------------
        # COUVERTURE VERTICALE
        # ----------------------------------------------------

        coverage = calculate_vertical_coverage(
            left_blocks,
            right_blocks
        )

        # ----------------------------------------------------
        # CHEVAUCHEMENT VERTICAL
        # ----------------------------------------------------

        overlap = calculate_overlap_ratio(
            left_blocks,
            right_blocks
        )

        # ----------------------------------------------------
        # HAUTEURS DES DEUX GROUPES
        # ----------------------------------------------------

        left_top = min(
            block["y0"]
            for block in left_blocks
        )

        left_bottom = max(
            block["y1"]
            for block in left_blocks
        )

        right_top = min(
            block["y0"]
            for block in right_blocks
        )

        right_bottom = max(
            block["y1"]
            for block in right_blocks
        )

        left_height = (
            left_bottom - left_top
        )

        right_height = (
            right_bottom - right_top
        )

        max_height = max(
            left_height,
            right_height
        )

        if max_height <= 0:
            continue

        height_balance = (
            min(
                left_height,
                right_height
            )
            / max_height
        )

        # ====================================================
        # SCORE
        # ====================================================

        score = 0.0

        # Équilibre des blocs
        score += balance * 30.0

        # Séparation des centres
        score += min(
            normalized_center_gap / 0.20,
            1.0
        ) * 25.0

        # Couverture verticale
        score += coverage * 20.0

        # Chevauchement vertical
        score += overlap * 10.0

        # Équilibre des hauteurs
        score += height_balance * 10.0

        # Gap réel
        score += min(
            gap / page_width / 0.10,
            1.0
        ) * 5.0

        candidates.append({
            "score": score,
            "separator": separator,
            "gap": gap,
            "center_gap": center_gap,
            "balance": balance,
            "overlap": overlap,
            "coverage": coverage,
            "height_balance": height_balance,
            "left_count": len(left_blocks),
            "right_count": len(right_blocks)
        })

    # ========================================================
    # AUCUN CANDIDAT
    # ========================================================

    if not candidates:
        return None

    # ========================================================
    # MEILLEUR CANDIDAT
    # ========================================================

    candidates.sort(
        key=lambda x: x["score"],
        reverse=True
    )

    best = candidates[0]

    # ========================================================
    # CONDITIONS FINALES
    # ========================================================

    if best["balance"] < 0.20:
        return None

    if best["coverage"] < 0.15:
        return None

    if best["center_gap"] < (
        page_width * MIN_CENTER_GAP_RATIO
    ):
        return None

    if best["height_balance"] < 0.30:
        return None

    # ========================================================
    # DEBUG
    # ========================================================

    print(
        f"    [Column detector] "
        f"separator={best['separator']:.2f}, "
        f"center_gap={best['center_gap']:.2f}, "
        f"gap={best['gap']:.2f}, "
        f"balance={best['balance']:.2f}, "
        f"overlap={best['overlap']:.2f}, "
        f"coverage={best['coverage']:.2f}, "
        f"height_balance={best['height_balance']:.2f}, "
        f"score={best['score']:.2f}"
    )

    return best["separator"]


# ============================================================
# SÉPARATION GAUCHE / DROITE
# ============================================================

def split_blocks_by_columns(
    blocks,
    separator
):
    """
    Sépare les blocs selon le centre X.
    """

    left_blocks = []
    right_blocks = []

    for block in blocks:

        center = block_center_x(block)

        if center < separator:
            left_blocks.append(block)
        else:
            right_blocks.append(block)

    return left_blocks, right_blocks


# ============================================================
# TRI DES BLOCS PAR LIGNE
# ============================================================

def sort_blocks(blocks):
    """
    Trie les blocs :
        1. de haut en bas
        2. puis de gauche à droite

    Les blocs proches verticalement sont regroupés dans
    une même ligne.
    """

    if not blocks:
        return []

    blocks = sorted(
        blocks,
        key=lambda b: (
            b["y0"],
            b["x0"]
        )
    )

    rows = []

    for block in blocks:

        placed = False

        for row in rows:

            row_top = min(
                item["y0"]
                for item in row
            )

            row_bottom = max(
                item["y1"]
                for item in row
            )

            overlap = max(
                0.0,
                min(
                    block["y1"],
                    row_bottom
                )
                -
                max(
                    block["y0"],
                    row_top
                )
            )

            block_height = (
                block["y1"] - block["y0"]
            )

            row_height = (
                row_bottom - row_top
            )

            if (
                block_height <= 0
                or row_height <= 0
            ):
                continue

            overlap_ratio = (
                overlap
                /
                min(
                    block_height,
                    row_height
                )
            )

            same_line = (
                overlap_ratio >= 0.30
                or
                abs(
                    block["y0"] - row_top
                ) <= Y_LINE_TOLERANCE
            )

            if same_line:

                row.append(block)
                placed = True

                break

        if not placed:
            rows.append([block])

    # ========================================================
    # Trier les lignes
    # ========================================================

    rows.sort(
        key=lambda row: min(
            block["y0"]
            for block in row
        )
    )

    # ========================================================
    # Trier les blocs dans chaque ligne
    # ========================================================

    ordered = []

    for row in rows:

        row.sort(
            key=lambda b: b["x0"]
        )

        ordered.extend(row)

    return ordered


# ============================================================
# BLOCS -> TEXTE
# ============================================================

def blocks_to_text(blocks):
    """
    Convertit une liste de blocs en texte propre.
    """

    if not blocks:
        return ""

    lines = []

    for block in blocks:

        text = block["text"]

        for line in text.splitlines():

            line = line.strip()

            if line:
                lines.append(line)

    return "\n".join(lines)


# ============================================================
# DÉBUT DE LA ZONE À DEUX COLONNES
# ============================================================

def detect_column_start(
    left_blocks,
    right_blocks
):
    """
    Détermine approximativement le début de la zone où
    les deux colonnes fonctionnent réellement.

    Cela permet de distinguer un éventuel header
    du contenu en colonnes.
    """

    if not left_blocks or not right_blocks:
        return None

    left_top = min(
        block["y0"]
        for block in left_blocks
    )

    right_top = min(
        block["y0"]
        for block in right_blocks
    )

    # Les deux colonnes commencent presque au même endroit.
    if abs(left_top - right_top) <= 15:
        return min(
            left_top,
            right_top
        )

    # Une colonne commence nettement plus haut.
    # On considère le début de la seconde comme le début
    # de la vraie zone à deux colonnes.
    return max(
        left_top,
        right_top
    )


# ============================================================
# RECONSTRUCTION PAGE DEUX COLONNES
# ============================================================

def reconstruct_two_column_page(
    full_width_blocks,
    left_blocks,
    right_blocks
):
    """
    Reconstruit une page à deux colonnes.

    Ordre final :

        HEADER
        ↓
        COLONNE GAUCHE
        ↓
        COLONNE DROITE
        ↓
        FOOTER
    """

    # ========================================================
    # TRI INITIAL
    # ========================================================

    full_width_blocks = sort_blocks(
        full_width_blocks
    )

    left_blocks = sort_blocks(
        left_blocks
    )

    right_blocks = sort_blocks(
        right_blocks
    )

    # ========================================================
    # CAS DE SÉCURITÉ
    # ========================================================

    if not left_blocks or not right_blocks:

        all_blocks = (
            full_width_blocks
            + left_blocks
            + right_blocks
        )

        return blocks_to_text(
            sort_blocks(all_blocks)
        )

    # ========================================================
    # DÉBUT DES COLONNES
    # ========================================================

    column_start = detect_column_start(
        left_blocks,
        right_blocks
    )

    if column_start is None:

        all_blocks = (
            full_width_blocks
            + left_blocks
            + right_blocks
        )

        return blocks_to_text(
            sort_blocks(all_blocks)
        )

    # ========================================================
    # INITIALISATION
    # ========================================================

    header_blocks = []

    real_left_blocks = []
    real_right_blocks = []

    # ========================================================
    # BLOCS GAUCHE
    # ========================================================

    for block in left_blocks:

        if (
            block["y1"]
            <= column_start + HEADER_TOLERANCE
        ):

            header_blocks.append(block)

        else:

            real_left_blocks.append(block)

    # ========================================================
    # BLOCS DROITE
    # ========================================================

    for block in right_blocks:

        if (
            block["y1"]
            <= column_start + HEADER_TOLERANCE
        ):

            header_blocks.append(block)

        else:

            real_right_blocks.append(block)

    # ========================================================
    # BLOCS FULL-WIDTH
    # ========================================================

    before_columns = []
    after_columns = []

    for block in full_width_blocks:

        if (
            block["y1"]
            <= column_start + HEADER_TOLERANCE
        ):

            before_columns.append(block)

        else:

            after_columns.append(block)

    # ========================================================
    # HEADER
    # ========================================================

    header_blocks.extend(
        before_columns
    )

    header_blocks = sort_blocks(
        header_blocks
    )

    # ========================================================
    # COLONNE GAUCHE
    # ========================================================

    real_left_blocks = sort_blocks(
        real_left_blocks
    )

    # ========================================================
    # COLONNE DROITE
    # ========================================================

    real_right_blocks = sort_blocks(
        real_right_blocks
    )

    # ========================================================
    # FOOTER
    # ========================================================

    after_columns = sort_blocks(
        after_columns
    )

    # ========================================================
    # CONSTRUCTION
    # ========================================================

    parts = []

    # --------------------------------------------------------
    # HEADER
    # --------------------------------------------------------

    header_text = blocks_to_text(
        header_blocks
    )

    if header_text:
        parts.append(header_text)

    # --------------------------------------------------------
    # COLONNE GAUCHE
    # --------------------------------------------------------

    left_text = blocks_to_text(
        real_left_blocks
    )

    if left_text:
        parts.append(left_text)

    # --------------------------------------------------------
    # COLONNE DROITE
    # --------------------------------------------------------

    right_text = blocks_to_text(
        real_right_blocks
    )

    if right_text:
        parts.append(right_text)

    # --------------------------------------------------------
    # FOOTER
    # --------------------------------------------------------

    footer_text = blocks_to_text(
        after_columns
    )

    if footer_text:
        parts.append(footer_text)

    return "\n\n".join(parts)


# ============================================================
# EXTRACTION PDF
# ============================================================

def extract_text_from_pdf(file_path):
    """
    Extraction du texte d'un PDF avec gestion :
        - une colonne
        - deux colonnes
        - header
        - footer
    """

    doc = pymupdf.open(file_path)

    pages_text = []

    try:

        for page_number, page in enumerate(doc):

            page_width = page.rect.width

            # =================================================
            # BLOCS
            # =================================================

            valid_blocks = get_valid_blocks(page)

            if not valid_blocks:

                print(
                    f"\n[Page {page_number + 1}] "
                    "Aucun bloc texte détecté"
                )

                continue

            # =================================================
            # FULL-WIDTH / COLONNES
            # =================================================

            (
                full_width_blocks,
                column_blocks
            ) = split_full_width_blocks(
                valid_blocks,
                page_width
            )

            # =================================================
            # DÉTECTION DES COLONNES
            # =================================================

            separator = detect_column_separator(
                column_blocks,
                page_width
            )

            # =================================================
            # DEBUG
            # =================================================

            print(
                f"\n[Page {page_number + 1}] "
                f"Largeur = {page_width:.2f}"
            )

            print(
                f"[Page {page_number + 1}] "
                f"Blocs = {len(valid_blocks)} | "
                f"Full-width = {len(full_width_blocks)} | "
                f"Blocs colonnes = {len(column_blocks)}"
            )

            # =================================================
            # UNE COLONNE
            # =================================================

            if separator is None:

                print(
                    f"[Page {page_number + 1}] "
                    "Une seule colonne détectée"
                )

                ordered_blocks = sort_blocks(
                    valid_blocks
                )

                page_text = blocks_to_text(
                    ordered_blocks
                )

            # =================================================
            # DEUX COLONNES
            # =================================================

            else:

                print(
                    f"[Page {page_number + 1}] "
                    "Deux colonnes détectées"
                )

                print(
                    f"[Page {page_number + 1}] "
                    f"Séparation = {separator:.2f}"
                )

                (
                    left_blocks,
                    right_blocks
                ) = split_blocks_by_columns(
                    column_blocks,
                    separator
                )

                page_text = reconstruct_two_column_page(
                    full_width_blocks,
                    left_blocks,
                    right_blocks
                )

            # =================================================
            # NETTOYAGE FINAL DE LA PAGE
            # =================================================

            page_text = page_text.strip()

            if page_text:
                pages_text.append(page_text)

    finally:

        doc.close()

    return "\n\n".join(
        pages_text
    ).strip()


# ============================================================
# EXTRACTION DOCX
# ============================================================

def extract_text_from_docx(file_path):
    """
    Extraction simple du texte d'un fichier DOCX.

    Les paragraphes sont extraits puis les tableaux.
    """

    document = Document(file_path)

    paragraphs = []

    # ========================================================
    # PARAGRAPHES
    # ========================================================

    for paragraph in document.paragraphs:

        text = paragraph.text.strip()

        if text:
            paragraphs.append(text)

    # ========================================================
    # TABLEAUX
    # ========================================================

    for table in document.tables:

        for row in table.rows:

            row_text = []

            for cell in row.cells:

                cell_text = cell.text.strip()

                if cell_text:
                    row_text.append(cell_text)

            if row_text:

                paragraphs.append(
                    " | ".join(row_text)
                )

    return "\n".join(
        paragraphs
    ).strip()


# ============================================================
# PARSER PRINCIPAL
# ============================================================

def extract_resume_text(file_path):
    """
    Fonction principale.

    Supporte :
        - PDF
        - DOCX
    """

    file_path = Path(file_path)

    # ========================================================
    # VÉRIFICATION FICHIER
    # ========================================================

    if not file_path.exists():

        raise FileNotFoundError(
            f"Fichier introuvable : {file_path}"
        )

    if not file_path.is_file():

        raise ValueError(
            f"Le chemin n'est pas un fichier : {file_path}"
        )

    extension = file_path.suffix.lower()

    # ========================================================
    # PDF
    # ========================================================

    if extension == ".pdf":

        return extract_text_from_pdf(
            file_path
        )

    # ========================================================
    # DOCX
    # ========================================================

    if extension == ".docx":

        return extract_text_from_docx(
            file_path
        )

    # ========================================================
    # FORMAT NON SUPPORTÉ
    # ========================================================

    raise ValueError(
        f"Format non supporté : {extension}. "
        "Utilisez un fichier PDF ou DOCX."
    )
