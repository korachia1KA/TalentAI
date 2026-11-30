from src.prediction.prediction import (
    build_features,
    predict_candidate
)

from src.explainability.shap_explainer import (
    explain_candidate
)

from src.explainability.lime_explainer import (
    explain_with_lime
)

from src.explainability.ollama_explainer import (
    generate_shap_explanation,
    generate_lime_explanation
)


# ============================================================
# PIPELINE ML
# ============================================================

def run_pipeline(
    candidate,
    model_name="catboost",
    shap_top_n=10,
    lime_num_features=10,
    lime_num_samples=300
):
    """
    Pipeline ML complet d'analyse d'un candidat.

    Étapes :
        1. Construction des features
        2. Prédiction ML
        3. Explication SHAP
        4. Explication LIME
        5. Explication SHAP avec Ollama
        6. Explication LIME avec Ollama

    Parameters
    ----------
    candidate : dict
        CandidateData converti en dictionnaire.

    model_name : str
        Nom du modèle ML à utiliser.

    Returns
    -------
    dict
        Résultats complets de l'analyse.
    """

    # ========================================================
    # 1. CONSTRUCTION DES FEATURES
    # ========================================================

    print("\n" + "=" * 70)
    print("CONSTRUCTION DES FEATURES")
    print("=" * 70)

    X = build_features(candidate)

    print("Features construites avec succès.")

    # ========================================================
    # 2. PRÉDICTION
    # ========================================================

    print("\n" + "=" * 70)
    print(f"PREDICTION ML - {model_name}")
    print("=" * 70)

    prediction = predict_candidate(
        candidate,
        model_name=model_name
    )

    print("Prédiction terminée.")

    # ========================================================
    # 3. SHAP
    # ========================================================

    print("\n" + "=" * 70)
    print("EXPLICATION SHAP")
    print("=" * 70)

    shap_result = []

    try:

        shap_result = explain_candidate(
            candidate,
            model_name=model_name,
            top_n=shap_top_n
        )

        print("SHAP terminé.")

    except Exception as e:

        print(
            f"[WARNING] Erreur SHAP "
            f"({model_name}) : {e}"
        )

    # ========================================================
    # 4. LIME
    # ========================================================

    print("\n" + "=" * 70)
    print("EXPLICATION LIME")
    print("=" * 70)

    lime_result = []

    try:

        lime_result = explain_with_lime(
            candidate,
            model_name=model_name,
            text_type="resume",
            num_features=lime_num_features,
            num_samples=lime_num_samples
        )

        print("LIME terminé.")

    except Exception as e:

        print(
            f"[WARNING] Erreur LIME "
            f"({model_name}) : {e}"
        )

    # ========================================================
    # 5. EXPLICATION SHAP AVEC OLLAMA
    # ========================================================

    print("\n" + "=" * 70)
    print("EXPLICATION SHAP AVEC OLLAMA")
    print("=" * 70)

    shap_explanation = None

    try:

        shap_explanation = generate_shap_explanation(
            prediction=prediction,
            shap_result=shap_result,
            model_name=model_name
        )

        print("Explication SHAP générée.")

    except Exception as e:

        print(
            f"[WARNING] Erreur Ollama SHAP "
            f"({model_name}) : {e}"
        )

    # ========================================================
    # 6. EXPLICATION LIME AVEC OLLAMA
    # ========================================================

    print("\n" + "=" * 70)
    print("EXPLICATION LIME AVEC OLLAMA")
    print("=" * 70)

    lime_explanation = None

    try:

        lime_explanation = generate_lime_explanation(
            prediction=prediction,
            lime_result=lime_result,
            model_name=model_name
        )

        print("Explication LIME générée.")

    except Exception as e:

        print(
            f"[WARNING] Erreur Ollama LIME "
            f"({model_name}) : {e}"
        )

    # ========================================================
    # 7. RESULTAT FINAL
    # ========================================================

    return {
        "model": model_name,

        "prediction": prediction,

        "shap": shap_result,

        "lime": lime_result,

        "shap_explanation": shap_explanation,

        "lime_explanation": lime_explanation
    }