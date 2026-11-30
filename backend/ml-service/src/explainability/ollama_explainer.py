import json
import re
import urllib.request
import urllib.error


# ============================================================
# CONFIGURATION OLLAMA
# ============================================================

OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = "llama3.2"

OLLAMA_NUM_PREDICT = 500
OLLAMA_TIMEOUT = 180


# ============================================================
# DESCRIPTION DES FEATURES
# ============================================================

FEATURE_DESCRIPTIONS = {

    # --------------------------------------------------------
    # FEATURES DU DATASET
    # --------------------------------------------------------

    "experience_years":
        "L'expérience du candidat",

    "job_experience_required":
        "L'expérience demandée pour le poste",

    "education_level":
        "Le niveau de formation du candidat",

    "resume_skills":
        "Les compétences du candidat",

    "required_skills":
        "Les compétences demandées pour le poste",

    "projects":
        "Les projets du candidat",

    "certifications":
        "Les certifications du candidat",

    "job_role":
        "Le rôle correspondant au poste",

    "job_description":
        "La description du poste",

    # --------------------------------------------------------
    # FEATURES CALCULÉES
    # --------------------------------------------------------

    "skills_overlap":
        "Le niveau de correspondance entre les compétences "
        "du candidat et celles demandées",

    "skills_jaccard":
        "Le niveau de similarité entre les compétences "
        "du candidat et celles demandées",

    "experience_gap":
        "L'écart entre l'expérience du candidat "
        "et l'expérience demandée",

    "num_projects":
        "Le nombre de projets du candidat",

    "resume_length":
        "La longueur du contenu du CV",

    "job_desc_length":
        "La longueur de la description du poste",

    "education_encoded":
        "Le niveau de formation utilisé par le modèle",

    "has_certification":
        "La présence d'une certification dans le CV",
}


# ============================================================
# MOTS GÉNÉRIQUES LIME
# ============================================================

GENERIC_WORDS = {
    "the", "a", "an", "with", "and", "of", "to", "in",
    "for", "on", "is", "are", "as", "that", "this",
    "from", "by", "or", "at", "be", "was", "were",
    "it", "s",

    "de", "du", "des", "et", "avec", "dans", "pour",
    "les", "le", "la", "un", "une"
}


# ============================================================
# NETTOYAGE NOM FEATURE
# ============================================================

def clean_feature_name(feature):

    if feature is None:
        return ""

    feature = str(feature).strip()

    feature = feature.replace("numeric__", "")
    feature = feature.replace("categorical__", "")

    feature = re.sub(r"\s+", " ", feature)

    return feature.strip()


# ============================================================
# LABEL HUMAIN
# ============================================================

def get_human_label(feature):

    feature = clean_feature_name(feature)

    if not feature:
        return ""

    normalized = feature.lower().strip()

    # Feature connue
    if normalized in FEATURE_DESCRIPTIONS:
        return FEATURE_DESCRIPTIONS[normalized]

    # --------------------------------------------------------
    # TF-IDF
    # --------------------------------------------------------

    if normalized.startswith("tfidf_"):

        word = normalized.replace("tfidf_", "", 1)
        word = word.replace("_", " ")

        return (
            f"Le terme « {word} » présent dans le texte"
        )

    if normalized.startswith("tfidf "):

        word = normalized.replace("tfidf ", "", 1)

        return (
            f"Le terme « {word} » présent dans le texte"
        )

    # --------------------------------------------------------
    # ROLE
    # --------------------------------------------------------

    if normalized.startswith("role_"):

        role = normalized.replace("role_", "", 1)
        role = role.replace("_", " ")

        return (
            f"La correspondance avec le rôle « {role} »"
        )

    # --------------------------------------------------------
    # NETTOYAGE GÉNÉRAL
    # --------------------------------------------------------

    cleaned = re.sub(r"\b\d{1,4}\b", "", feature)
    cleaned = re.sub(r"\s+", " ", cleaned)

    return cleaned.strip()


# ============================================================
# VALIDATION FEATURE SHAP
# ============================================================

def is_valid_explanation_feature(feature):

    feature = clean_feature_name(feature)

    if not feature:
        return False

    normalized = feature.lower().strip()

    # Variables à ne jamais afficher
    if normalized in {
        "resume_id",
        "shortlisted",
        "resume_text"
    }:
        return False

    # Seulement chiffres / symboles
    if re.fullmatch(r"[\d\W\_]+", feature):
        return False

    # Exemple : 10t20
    if re.fullmatch(
        r"\d{1,2}t\d{1,2}",
        feature,
        flags=re.IGNORECASE
    ):
        return False

    return True


# ============================================================
# VALIDATION LIME
# ============================================================

def is_meaningful_lime_feature(feature):

    feature = clean_feature_name(feature)

    if not feature:
        return False

    normalized = feature.lower().strip()

    if normalized in GENERIC_WORDS:
        return False

    if len(normalized) <= 2:
        return False

    if normalized.isdigit():
        return False

    return True


# ============================================================
# FORMAT SHAP
# ============================================================

def format_shap_factors(shap_result):

    positive = []
    negative = []

    if not shap_result:
        return {
            "positive": [],
            "negative": []
        }

    for factor in shap_result:

        if not isinstance(factor, dict):
            continue

        feature = clean_feature_name(
            factor.get("feature", "")
        )

        if not is_valid_explanation_feature(feature):
            continue

        label = get_human_label(feature)

        if not label:
            continue

        try:
            value = float(
                factor.get("shap_value", 0.0)
            )
        except (TypeError, ValueError):
            continue

        if value == 0:
            continue

        item = {
            "feature": feature,
            "label": label,
            "direction":
                "positive" if value > 0 else "negative",
            "source": "SHAP",
            "shap_value": value,
            "feature_value":
                factor.get("feature_value", None)
        }

        if value > 0:
            positive.append(item)
        else:
            negative.append(item)

    # Trier par importance
    positive.sort(
        key=lambda x: abs(x["shap_value"]),
        reverse=True
    )

    negative.sort(
        key=lambda x: abs(x["shap_value"]),
        reverse=True
    )

    return {
        "positive": positive[:5],
        "negative": negative[:5]
    }


# ============================================================
# FORMAT LIME
# ============================================================

LIME_MIN_ABS_VALUE = 0.000001


def format_lime_factors(lime_result):

    positive = []
    negative = []

    if not lime_result:
        return {
            "positive": [],
            "negative": []
        }

    for factor in lime_result:

        if not isinstance(factor, dict):
            continue

        feature = clean_feature_name(
            factor.get("feature", "")
        )

        if not is_meaningful_lime_feature(feature):
            continue

        if not is_valid_explanation_feature(feature):
            continue

        try:
            value = float(
                factor.get("lime_value", 0.0)
            )
        except (TypeError, ValueError):
            continue

        if abs(value) < LIME_MIN_ABS_VALUE:
            continue

        label = get_human_label(feature)

        if not label:
            continue

        item = {
            "feature": feature,
            "label": label,
            "direction":
                "positive" if value > 0 else "negative",
            "source": "LIME",
            "lime_value": value
        }

        if value > 0:
            positive.append(item)
        else:
            negative.append(item)

    positive.sort(
        key=lambda x: abs(x["lime_value"]),
        reverse=True
    )

    negative.sort(
        key=lambda x: abs(x["lime_value"]),
        reverse=True
    )

    return {
        "positive": positive[:5],
        "negative": negative[:5]
    }


# ============================================================
# FORMAT FACTEURS POUR OLLAMA
# ============================================================

def format_factors_for_llm(factors):

    if not factors:
        return "Aucun facteur notable."

    lines = []

    for factor in factors:

        label = factor.get("label", "")

        if label:
            lines.append(
                f"- {label}"
            )

    return "\n".join(lines)


# ============================================================
# NETTOYAGE RÉPONSE OLLAMA
# ============================================================

def clean_llm_response(text):

    if not text:
        return "Aucune explication générée."

    text = str(text).strip()

    # Supprimer les blocs markdown
    text = re.sub(
        r"^```(?:text|markdown)?",
        "",
        text,
        flags=re.IGNORECASE
    )

    text = re.sub(
        r"```$",
        "",
        text
    )

    lines = [
        line.strip()
        for line in text.split("\n")
        if line.strip()
    ]

    unwanted_exact = {
        "bonjour",
        "bonjour !",
        "bonjour!",
        "salut",
        "salut !",
        "salut!"
    }

    unwanted_phrases = [
        "je vais vous expliquer",
        "je vais expliquer",
        "je vais vous présenter",
        "voici une explication",
        "voici l'explication",
        "voici une reformulation",
        "voici un résumé",
        "permettez-moi de",
        "dans cette explication",
        "je vais maintenant"
    ]

    cleaned_lines = []

    for line in lines:

        normalized = line.lower().strip()

        if normalized in unwanted_exact:
            continue

        if any(
            phrase in normalized
            for phrase in unwanted_phrases
        ):
            continue

        cleaned_lines.append(line)

    return "\n".join(cleaned_lines).strip()


# ============================================================
# APPEL OLLAMA
# ============================================================

def ask_ollama(prompt):

    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False,

        "options": {
            "temperature": 0,
            "num_predict": OLLAMA_NUM_PREDICT,
            "repeat_penalty": 1.1
        }
    }

    data = json.dumps(
        payload,
        ensure_ascii=False
    ).encode("utf-8")

    request = urllib.request.Request(
        OLLAMA_URL,
        data=data,
        headers={
            "Content-Type": "application/json"
        },
        method="POST"
    )

    try:

        with urllib.request.urlopen(
            request,
            timeout=OLLAMA_TIMEOUT
        ) as response:

            raw_response = (
                response
                .read()
                .decode("utf-8")
            )

            result = json.loads(raw_response)

        return clean_llm_response(
            result.get("response", "")
        )

    except urllib.error.HTTPError as e:

        try:
            error_body = (
                e.read()
                .decode("utf-8")
            )
        except Exception:
            error_body = ""

        raise RuntimeError(
            f"Ollama a retourné une erreur HTTP "
            f"{e.code}. Réponse : {error_body}"
        ) from e

    except urllib.error.URLError as e:

        raise RuntimeError(
            "Impossible de contacter Ollama.\n"
            "Vérifie que Ollama est lancé et que "
            f"le modèle '{OLLAMA_MODEL}' est disponible.\n"
            "Commande : ollama list"
        ) from e

    except json.JSONDecodeError as e:

        raise RuntimeError(
            "Ollama a retourné une réponse JSON invalide."
        ) from e


# ============================================================
# VALIDATION PRÉDICTION
# ============================================================

def get_prediction_values(prediction):

    if not isinstance(prediction, dict):
        raise ValueError(
            "prediction doit être un dictionnaire."
        )

    prediction_value = prediction.get("prediction")

    if prediction_value is None:
        raise ValueError(
            "La clé 'prediction' est absente."
        )

    try:
        prediction_value = int(prediction_value)
    except (TypeError, ValueError):
        raise ValueError(
            "La valeur de 'prediction' doit être 0 ou 1."
        )

    if prediction_value not in (0, 1):
        raise ValueError(
            "La valeur de 'prediction' doit être 0 ou 1."
        )

    try:
        probability = float(
            prediction.get(
                "probability_match",
                0.0
            )
        )
    except (TypeError, ValueError):
        probability = 0.0

    probability = max(
        0.0,
        min(1.0, probability)
    )

    return prediction_value, probability


# ============================================================
# LABEL MATCHING
# ============================================================

def get_prediction_label(prediction_value):

    if prediction_value == 1:
        return "MATCH"

    return "NON MATCH"


# ============================================================
# EXPLICATION SHAP
# ============================================================

def generate_shap_explanation(
    prediction,
    shap_result,
    model_name=None
):

    prediction_value, probability = (
        get_prediction_values(prediction)
    )

    prediction_label = get_prediction_label(
        prediction_value
    )

    shap_factors = format_shap_factors(
        shap_result
    )

    shap_positive = format_factors_for_llm(
        shap_factors["positive"]
    )

    shap_negative = format_factors_for_llm(
        shap_factors["negative"]
    )

    prompt = f"""
Tu es un module d'explication XAI.

La prédiction a déjà été calculée par un modèle
de machine learning.

Tu dois uniquement reformuler les facteurs SHAP
fournis.

Tu ne dois PAS prendre de décision.
Tu ne dois PAS recalculer le score.
Tu ne dois PAS modifier la décision.
Tu ne dois PAS inventer d'information.

==================================================
RÉSULTAT DU MODÈLE
==================================================

Décision : {prediction_label}
Score de matching : {probability:.1%}

==================================================
FACTEURS SHAP
==================================================

FACTEURS FAVORABLES :

{shap_positive}

FACTEURS DÉFAVORABLES :

{shap_negative}

==================================================
RÈGLES
==================================================

- Réponds uniquement en français.
- Utilise uniquement les facteurs fournis.
- Ne rajoute aucun facteur.
- Ne parle pas du CV dans son ensemble.
- Ne fais aucun résumé du candidat.
- Ne donne aucune recommandation de recrutement.
- Ne parle pas de fairness.
- Ne parle pas de biais.
- Ne parle pas du code.
- Ne donne pas les valeurs numériques SHAP.
- Une contribution positive signifie qu'elle a favorisé
  la prédiction dans la direction du MATCH.
- Une contribution négative signifie qu'elle a défavorisé
  la prédiction dans la direction du MATCH.

Utilise des phrases courtes et naturelles.

Exemples :

"Le niveau de correspondance des compétences
a favorisé la prédiction."

"L'expérience du candidat est cohérente avec
l'expérience demandée."

"L'écart d'expérience a légèrement défavorisé
la prédiction."

==================================================
FORMAT OBLIGATOIRE
==================================================

Facteurs favorables :

- Une phrase courte par facteur.

Facteurs défavorables :

- Une phrase courte par facteur.

Ne génère aucune autre section.

Ne génère pas :
- Résultat du matching
- Décision
- Score de matching
- Résumé
- Conclusion
"""

    return ask_ollama(prompt)


# ============================================================
# EXPLICATION LIME
# ============================================================

def generate_lime_explanation(
    prediction,
    lime_result,
    model_name=None
):

    prediction_value, probability = (
        get_prediction_values(prediction)
    )

    prediction_label = get_prediction_label(
        prediction_value
    )

    lime_factors = format_lime_factors(
        lime_result
    )

    lime_positive = format_factors_for_llm(
        lime_factors["positive"]
    )

    lime_negative = format_factors_for_llm(
        lime_factors["negative"]
    )

    prompt = f"""
Tu es un module d'explication XAI.

La prédiction a déjà été calculée par un modèle
de machine learning.

Tu dois uniquement reformuler les facteurs LIME
fournis.

Tu ne dois PAS prendre de décision.
Tu ne dois PAS recalculer le score.
Tu ne dois PAS modifier la décision.
Tu ne dois PAS inventer d'information.

==================================================
RÉSULTAT DU MODÈLE
==================================================

Décision : {prediction_label}
Score de matching : {probability:.1%}

==================================================
FACTEURS LIME
==================================================

TERMES FAVORABLES :

{lime_positive}

TERMES DÉFAVORABLES :

{lime_negative}

==================================================
RÈGLES
==================================================

- Réponds uniquement en français.
- Utilise uniquement les termes LIME fournis.
- Ne rajoute aucun terme.
- Ne fais aucun résumé du candidat.
- Ne donne aucune recommandation de recrutement.
- Ne parle pas de fairness.
- Ne parle pas de biais.
- Ne parle pas du code.
- Ne donne pas les valeurs numériques LIME.

Une contribution positive signifie que le terme
a influencé localement la prédiction dans la
direction du MATCH.

Une contribution négative signifie que le terme
a influencé localement la prédiction dans une
direction opposée au MATCH.

Utilise des formulations comme :

"Le terme « python » a contribué favorablement
à la prédiction."

"Le terme « machine learning » a influencé
localement la prédiction."

"Le terme « php » a influencé localement
la prédiction dans une direction opposée
au match."

==================================================
FORMAT OBLIGATOIRE
==================================================

Facteurs favorables :

- Une phrase courte par terme.

Facteurs défavorables :

- Une phrase courte par terme.

Ne génère aucune autre section.

Ne génère pas :
- Résultat du matching
- Décision
- Score de matching
- Résumé
- Conclusion
"""


    return ask_ollama(prompt)


# ============================================================
# GÉNÉRATION DU RÉSULTAT COMPLET
# ============================================================

def generate_matching_explanation(
    prediction,
    shap_result,
    lime_result,
    model_name=None
):

    # --------------------------------------------------------
    # RÉCUPÉRATION DÉCISION + SCORE
    # --------------------------------------------------------

    prediction_value, probability = (
        get_prediction_values(prediction)
    )

    prediction_label = get_prediction_label(
        prediction_value
    )

    # --------------------------------------------------------
    # EXPLICATION SHAP
    # --------------------------------------------------------

    shap_explanation = generate_shap_explanation(
        prediction=prediction,
        shap_result=shap_result,
        model_name=model_name
    )

    # --------------------------------------------------------
    # EXPLICATION LIME
    # --------------------------------------------------------

    lime_explanation = generate_lime_explanation(
        prediction=prediction,
        lime_result=lime_result,
        model_name=model_name
    )

    # --------------------------------------------------------
    # RÉSULTAT FINAL
    # --------------------------------------------------------

    final_result = f"""
Résultat du matching

Décision : {prediction_label}
Score de matching : {probability:.1%}

Explication SHAP

{shap_explanation}

Explication LIME

{lime_explanation}
"""

    return final_result.strip()