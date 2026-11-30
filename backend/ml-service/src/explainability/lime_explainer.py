from lime.lime_text import LimeTextExplainer
import numpy as np
import pandas as pd

from src.prediction.prediction import load_model, build_features


# ============================================================
# LIME EXPLAINER
# ============================================================

def create_lime_explainer():

    return LimeTextExplainer(
        class_names=["Non Match", "Match"],
        random_state=42,
        bow=True,
        split_expression=r"\W+"
    )


# ============================================================
# EXPLAIN CANDIDATE
# ============================================================

def explain_with_lime(
    candidate,
    model_name,
    text_type="resume",
    num_features=10,
    num_samples=2000
):

    # --------------------------------------------------------
    # Charger le modèle
    # --------------------------------------------------------

    model = load_model(model_name)

    # --------------------------------------------------------
    # Créer LIME
    # --------------------------------------------------------

    explainer = create_lime_explainer()

    # --------------------------------------------------------
    # Texte à expliquer
    # --------------------------------------------------------

    resume_text = str(
        candidate.get("resume_text", "")
    )

    job_text = str(
        candidate.get("job_description", "")
    )

    if text_type == "resume":

        base_text = resume_text

    elif text_type == "job_description":

        base_text = job_text

    else:

        base_text = (
            resume_text
            + " "
            + job_text
        )

    if not base_text.strip():
        raise ValueError(
            "Le texte à expliquer est vide."
        )

    # --------------------------------------------------------
    # Features originales
    # --------------------------------------------------------

    X_original = build_features(candidate)

    feature_names = X_original.columns.tolist()

    # --------------------------------------------------------
    # Prediction function
    # --------------------------------------------------------

    def predict_fn(texts):

        X_list = []

        for text in texts:

            temp = candidate.copy()

            # ------------------------------------------------
            # Modifier le texte analysé
            # ------------------------------------------------

            if text_type == "resume":

                temp["resume_text"] = text

            elif text_type == "job_description":

                temp["job_description"] = text

            else:

                temp["resume_text"] = text

            # ------------------------------------------------
            # IMPORTANT :
            # reconstruire exactement le même pipeline
            # ------------------------------------------------

            X = build_features(temp)

            X = X.reindex(
                columns=feature_names,
                fill_value=0
            )

            X_list.append(X)

        # ----------------------------------------------------
        # Batch
        # ----------------------------------------------------

        X_batch = pd.concat(
            X_list,
            ignore_index=True
        )

        # ----------------------------------------------------
        # Probabilités
        # ----------------------------------------------------

        probabilities = model.predict_proba(
            X_batch
        )

        return np.asarray(
            probabilities,
            dtype=float
        )

    # ========================================================
    # PREDICTION ORIGINALE
    # ========================================================

    original_proba = predict_fn(
        [base_text]
    )[0]

    predicted_class = int(
        np.argmax(original_proba)
    )

    # ========================================================
    # EXPLICATION LIME
    # ========================================================

    explanation = explainer.explain_instance(

        text_instance=base_text,

        classifier_fn=predict_fn,

        labels=[predicted_class],

        num_features=num_features,

        num_samples=num_samples,

        distance_metric="cosine"
    )

    # ========================================================
    # RÉSULTATS
    # ========================================================

    results = []

    for feature, value in explanation.as_list(
        label=predicted_class
    ):

        value = float(value)

        results.append({

            "feature": str(feature),

            "lime_value": value,

            "direction":
                "positive"
                if value > 0
                else "negative"
        })

    return results