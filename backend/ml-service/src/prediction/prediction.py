import joblib
import pandas as pd
import numpy as np
import re
from pathlib import Path


# ============================================================
# PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parents[2]

MODEL_DIR = BASE_DIR / "models"
ARTIFACTS_DIR = BASE_DIR / "artifacts"


# ============================================================
# MODELS
# ============================================================

MODEL_PATHS = {
    "logistic_regression":
        MODEL_DIR / "logistic_regression_model.pkl",

    "random_forest":
        MODEL_DIR / "random_forest_model.pkl",

    "xgboost":
        MODEL_DIR / "xgboost_model.pkl",

    "lightgbm":
        MODEL_DIR / "lightgbm_model.pkl",

    "catboost":
        MODEL_DIR / "catboost_model.pkl",
}


# ============================================================
# ARTIFACTS
# ============================================================

TFIDF_PATH = (
    ARTIFACTS_DIR /
    "tfidf_vectorizer.pkl"
)

FEATURE_COLS_PATH = (
    ARTIFACTS_DIR /
    "feature_columns.pkl"
)

EDU_MAP_PATH = (
    ARTIFACTS_DIR /
    "education_map.pkl"
)


# ============================================================
# CACHE
# ============================================================

_cache = {}


# ============================================================
# TEXT CLEANING
# ============================================================

def clean_text(text):
    """
    Nettoyage du texte.
    
    Cette fonction reproduit le nettoyage
    effectué dans le notebook.
    """

    if pd.isna(text):
        return ""

    text = str(text).lower()

    # URLs
    text = re.sub(
        r'http\S+|www\S+',
        ' ',
        text
    )

    # Emails
    text = re.sub(
        r'\S+@\S+',
        ' ',
        text
    )

    # Caractères non alphabétiques
    text = re.sub(
        r'[^a-zA-Z\s]',
        ' ',
        text
    )

    # Espaces multiples
    text = re.sub(
        r'\s+',
        ' ',
        text
    )

    return text.strip()


# ============================================================
# SKILLS
# ============================================================

def parse_skills(skill_text):
    """
    Convertit l'entrée en liste de compétences en minuscules.
    Accepte :
      - chaîne séparée par des virgules
      - liste de chaînes
      - tableau NumPy
      - None
    """
    if skill_text is None:
        return []

    # Si c'est déjà une liste
    if isinstance(skill_text, list):
        return [s.strip().lower() for s in skill_text if s and str(s).strip()]

    # Si c'est une chaîne
    if isinstance(skill_text, str):
        if skill_text.lower() == "none" or not skill_text.strip():
            return []
        return [s.strip().lower() for s in skill_text.split(",") if s.strip()]

    # Autres (ex: numpy array)
    try:
        arr = list(skill_text)
        return [str(s).strip().lower() for s in arr if s and str(s).strip()]
    except:
        return []


def jaccard_similarity(list1, list2):

    set1 = set(list1)
    set2 = set(list2)

    union = len(
        set1.union(set2)
    )

    if union == 0:
        return 0.0

    return (
        len(set1.intersection(set2))
        / union
    )


def overlap_ratio(
    resume_skills,
    required_skills
):

    set_r = set(resume_skills)
    set_j = set(required_skills)

    if len(set_j) == 0:
        return 0.0

    return (
        len(set_r.intersection(set_j))
        / len(set_j)
    )


# ============================================================
# LOAD ARTIFACTS
# ============================================================

def _load_artifacts():

    if "vectorizer" not in _cache:

        _cache["vectorizer"] = joblib.load(
            TFIDF_PATH
        )

        _cache["feature_columns"] = joblib.load(
            FEATURE_COLS_PATH
        )

        _cache["education_map"] = joblib.load(
            EDU_MAP_PATH
        )

    return (
        _cache["vectorizer"],
        _cache["feature_columns"],
        _cache["education_map"]
    )


# ============================================================
# LOAD MODEL
# ============================================================

def load_model(model_name: str):

    if model_name not in MODEL_PATHS:

        raise ValueError(
            f"Modèle inconnu : '{model_name}'. "
            f"Disponibles : "
            f"{list(MODEL_PATHS.keys())}"
        )

    return joblib.load(
        MODEL_PATHS[model_name]
    )


# ============================================================
# BUILD FEATURES
# ============================================================

def build_features(candidate: dict):
    """
    Construit exactement les mêmes features
    que celles utilisées pendant l'entraînement
    dans le notebook.
    """

    (
        vectorizer,
        feature_columns,
        education_map
    ) = _load_artifacts()


    # ========================================================
    # 1. TEXT CLEANING
    # ========================================================

    resume_clean = clean_text(
        candidate.get(
            "resume_text",
            ""
        )
    )

    job_desc_clean = clean_text(
        candidate.get(
            "job_description",
            ""
        )
    )


    # ========================================================
    # 2. COMBINED TEXT
    # ========================================================

    combined = (
        resume_clean
        + " "
        + job_desc_clean
    )


    # ========================================================
    # 3. TF-IDF
    # ========================================================

    # IMPORTANT :
    # On utilise le TF-IDF déjà entraîné.
    # On ne fait PAS fit_transform ici.

    tfidf_matrix = vectorizer.transform(
        [combined]
    )

    tfidf_feature_names = (
        vectorizer.get_feature_names_out()
    )

    tfidf_names = [
        f"tfidf_{name}"
        for name in tfidf_feature_names
    ]

    X_tfidf = pd.DataFrame(
        tfidf_matrix.toarray(),
        columns=tfidf_names
    )


    # ========================================================
    # 4. SKILLS
    # ========================================================

    resume_skills = parse_skills(
        candidate.get(
            "resume_skills",
            "None"
        )
    )

    required_skills = parse_skills(
        candidate.get(
            "required_skills",
            "None"
        )
    )

    skills_jaccard = jaccard_similarity(
        resume_skills,
        required_skills
    )

    skills_overlap = overlap_ratio(
        resume_skills,
        required_skills
    )


    # ========================================================
    # 5. EXPERIENCE
    # ========================================================

    experience_years = candidate.get(
        "experience_years",
        0
    )

    job_experience_required = candidate.get(
        "job_experience_required",
        0
    )

    # Protection contre NaN
    if pd.isna(experience_years):
        experience_years = 0

    if pd.isna(job_experience_required):
        job_experience_required = 0

    experience_gap = (
        experience_years
        - job_experience_required
    )

    # ========================================================
    # 6. PROJECTS
    # ========================================================
    projects = candidate.get("projects", "None")
    # Si c'est une liste, la convertir en chaîne ou compter directement
    if isinstance(projects, list):
        # Compter les éléments non vides
        num_projects = len([p for p in projects if p and str(p).strip()])
    elif isinstance(projects, str):
        if projects.lower() == "none" or not projects.strip():
            num_projects = 0
        else:
            # Séparer par point-virgule
            num_projects = len([p for p in projects.split(";") if p.strip()])
    else:
        # Autre cas (None, etc.)
        num_projects = 0

    # ========================================================
    # 7. CERTIFICATIONS
    # ========================================================
    certifications = candidate.get("certifications", "None")
    # Si c'est une liste, vérifier si elle contient des éléments non vides
    if isinstance(certifications, list):
        has_certification = 1 if any(c and str(c).strip() for c in certifications) else 0
    elif isinstance(certifications, str):
        if certifications.lower() == "none" or not certifications.strip():
            has_certification = 0
        else:
            has_certification = 1
    else:
        # Autre cas
        has_certification = 0


    # ========================================================
    # 8. EDUCATION
    # ========================================================

    education_level = candidate.get(
        "education_level",
        "Bachelors"
    )

    education_encoded = education_map.get(
        education_level,
        1
    )


    # ========================================================
    # 9. TEXT LENGTH
    # ========================================================

    resume_length = len(
        resume_clean.split()
    )

    job_desc_length = len(
        job_desc_clean.split()
    )


    # ========================================================
    # 10. NUMERIC FEATURES
    # ========================================================

    numeric_df = pd.DataFrame([{

        "experience_years":
            experience_years,

        "job_experience_required":
            job_experience_required,

        "education_encoded":
            education_encoded,

        "skills_jaccard":
            skills_jaccard,

        "skills_overlap":
            skills_overlap,

        "experience_gap":
            experience_gap,

        "num_projects":
            num_projects,

        "has_certification":
            has_certification,

        "resume_length":
            resume_length,

        "job_desc_length":
            job_desc_length
    }])


    # ========================================================
    # 11. JOB ROLE ONE-HOT
    # ========================================================

    role = candidate.get(
        "job_role",
        "Unknown"
    )

    # On récupère les colonnes role_*
    # directement depuis feature_columns.
    #
    # Exemple :
    # role_Data Scientist
    # role_Software Engineer
    # role_Web Developer
    # ...

    role_columns = [
        col
        for col in feature_columns
        if col.startswith("role_")
    ]

    role_df = pd.DataFrame(
        0,
        index=[0],
        columns=role_columns
    )

    role_col = f"role_{role}"

    if role_col in role_df.columns:

        role_df.loc[
            0,
            role_col
        ] = 1


    # ========================================================
    # 12. ASSEMBLAGE
    # ========================================================

    X = pd.concat(
        [
            numeric_df,
            X_tfidf,
            role_df
        ],
        axis=1
    )


    # ========================================================
    # 13. ALIGNEMENT AVEC X_train
    # ========================================================

    # Certaines colonnes peuvent manquer :
    # on les ajoute avec 0.

    for col in feature_columns:

        if col not in X.columns:

            X[col] = 0


    # IMPORTANT :
    # même ordre de colonnes que pendant l'entraînement

    X = X[
        feature_columns
    ]


    # ========================================================
    # 14. VERIFICATIONS
    # ========================================================

    if X.shape[1] != len(feature_columns):

        raise ValueError(
            f"Nombre de features incorrect : "
            f"{X.shape[1]} au lieu de "
            f"{len(feature_columns)}"
        )

    if list(X.columns) != list(
        feature_columns
    ):

        raise ValueError(
            "L'ordre des features ne correspond "
            "pas à celui utilisé pendant "
            "l'entraînement."
        )


    return X


# ============================================================
# PREDICTION
# ============================================================

def predict_candidate(
    candidate: dict,
    model_name: str = "catboost"
):

    # --------------------------------------------------------
    # Charger le modèle
    # --------------------------------------------------------

    model = load_model(
        model_name
    )


    # --------------------------------------------------------
    # Construire les features
    # --------------------------------------------------------

    X = build_features(
        candidate
    )


    # --------------------------------------------------------
    # Prediction
    # --------------------------------------------------------

    prediction = model.predict(
        X
    )[0]


    # --------------------------------------------------------
    # Probabilités
    # --------------------------------------------------------

    probability = model.predict_proba(
        X
    )[0]


    # --------------------------------------------------------
    # Résultat
    # --------------------------------------------------------

    return {

        "model":
            model_name,

        "prediction":
            int(prediction),

        "probability_no_match":
            float(probability[0]),

        "probability_match":
            float(probability[1]),

        "is_shortlisted":
            bool(prediction == 1)
    }