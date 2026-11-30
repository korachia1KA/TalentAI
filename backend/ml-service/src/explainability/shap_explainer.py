import shap
import numpy as np
import logging
import joblib

logging.getLogger("shap").setLevel(logging.ERROR)


# ============================================================
# PATHS
# ============================================================

from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]

ARTIFACTS_DIR = BASE_DIR / "artifacts"

X_TRAIN_SHAP_PATH = ARTIFACTS_DIR / "X_train_shap.pkl"


# ============================================================
# NORMALISATION SHAP
# ============================================================

def _normalize_shap_values(
    raw_values,
    expected_features=None
):

    if isinstance(raw_values, list):

        if len(raw_values) == 0:
            raise ValueError(
                "SHAP a retourné une liste vide."
            )

        values = np.asarray(
            raw_values[1]
            if len(raw_values) == 2
            else raw_values[0],
            dtype=float
        )

    else:

        values = np.asarray(
            raw_values,
            dtype=float
        )


    if values.size == 0:

        raise ValueError(
            "SHAP a retourné des valeurs vides."
        )


    # --------------------------------------------------------
    # 3 dimensions
    # --------------------------------------------------------

    if values.ndim == 3:

        if values.shape[0] != 1:

            raise ValueError(
                f"Plusieurs échantillons SHAP reçus : "
                f"{values.shape}"
            )

        values = values[0]

        if values.ndim != 2:

            raise ValueError(
                f"Format SHAP inattendu : "
                f"{values.shape}"
            )

        values = (
            values[:, 1]
            if values.shape[1] >= 2
            else values[:, 0]
        )


    # --------------------------------------------------------
    # 2 dimensions
    # --------------------------------------------------------

    elif values.ndim == 2:

        if values.shape[0] == 1:

            values = values[0]

        elif (
            expected_features is not None
            and values.shape[1] == expected_features
        ):

            values = values[0]

        elif (
            expected_features is not None
            and values.shape[0] == expected_features
            and values.shape[1] == 2
        ):

            values = values[:, 1]

        else:

            values = values[0]


    # --------------------------------------------------------
    # 1 dimension
    # --------------------------------------------------------

    elif values.ndim != 1:

        raise ValueError(
            f"Format SHAP inattendu : "
            f"{values.shape}"
        )


    values = np.asarray(
        values,
        dtype=float
    ).flatten()


    if (
        expected_features is not None
        and len(values) != expected_features
    ):

        raise ValueError(
            f"Nombre de valeurs SHAP "
            f"({len(values)}) différent du "
            f"nombre de features attendu "
            f"({expected_features})."
        )


    return values


# ============================================================
# EXPLICATION D'UN CANDIDAT
# ============================================================

def explain_candidate(
    candidate,
    model_name,
    top_n=10
):

    from src.prediction.prediction import load_model, build_features


    # --------------------------------------------------------
    # Charger modèle
    # --------------------------------------------------------

    model = load_model(
        model_name
    )


    # --------------------------------------------------------
    # Construire features candidat
    # --------------------------------------------------------

    X_candidate = build_features(
        candidate
    )


    feature_names = (
        X_candidate.columns.tolist()
    )

    n_features = len(
        feature_names
    )

    model_class = type(model).__name__


    # ========================================================
    # TREE MODELS
    # ========================================================

    if model_class in [

        "XGBClassifier",

        "RandomForestClassifier",

        "LGBMClassifier",

        "CatBoostClassifier"

    ]:

        explainer = shap.TreeExplainer(
            model
        )

        shap_result = explainer(
            X_candidate
        )

        raw_values = shap_result.values


    # ========================================================
    # LOGISTIC REGRESSION
    # ========================================================

    elif model_class == "LogisticRegression":

        # ----------------------------------------------------
        # Charger X_train de référence
        # ----------------------------------------------------

        if not X_TRAIN_SHAP_PATH.exists():

            raise FileNotFoundError(
                "X_train_shap.pkl introuvable.\n"
                "Sauvegarde-le depuis le notebook Kaggle "
                "puis place-le dans artifacts/."
            )


        X_train = joblib.load(
            X_TRAIN_SHAP_PATH
        )


        # ----------------------------------------------------
        # Vérifier les features
        # ----------------------------------------------------

        for col in feature_names:

            if col not in X_train.columns:

                X_train[col] = 0


        X_train = X_train[
            feature_names
        ]


        # ----------------------------------------------------
        # Masker
        # ----------------------------------------------------

        masker = shap.maskers.Independent(
            X_train,
            max_samples=min(
                1000,
                len(X_train)
            )
        )


        # ----------------------------------------------------
        # Explainer
        # ----------------------------------------------------

        explainer = shap.LinearExplainer(
            model,
            masker
        )


        shap_result = explainer(
            X_candidate
        )

        raw_values = shap_result.values


    else:

        raise ValueError(
            f"Modèle non supporté pour SHAP : "
            f"{model_class}"
        )


    # ========================================================
    # NORMALISATION
    # ========================================================

    values = _normalize_shap_values(
        raw_values,
        expected_features=n_features
    )


    # ========================================================
    # CONSTRUCTION EXPLICATION
    # ========================================================

    explanations = []


    for feature, value in zip(
        feature_names,
        values
    ):

        if value == 0:
            continue

        explanations.append({

            "feature":
                str(feature),

            "shap_value":
                float(value),

            "feature_value":
                X_candidate.iloc[0][feature],

            "direction":
                "positive"
                if value > 0
                else "negative"

        })


    # ========================================================
    # TRI
    # ========================================================

    explanations.sort(
        key=lambda x: abs(
            x["shap_value"]
        ),
        reverse=True
    )


    return explanations[:top_n]