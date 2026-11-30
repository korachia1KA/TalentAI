from pathlib import Path
from typing import Union

from src.extraction.resume_parser import extract_resume_text
from src.extraction.language_detector import detect_language
from src.extraction.translator import translate_to_english

from src.structuring.llm_cv_structurer import extract_cv_information
from src.structuring.llm_job_structurer import extract_job_information
from src.structuring.merge_cv_job import merge_cv_job

from src.pipeline.pipeline import run_pipeline


def run_complete_pipeline(
    cv_source: Union[str, Path],
    job_description: str,
    model_name: str = "catboost",
    shap_top_n: int = 10,
    lime_num_features: int = 10,
    lime_num_samples: int = 300
) -> dict:

    # ========================================================
    # 1. VALIDATION
    # ========================================================

    if not job_description or not job_description.strip():
        raise ValueError("La description du poste est vide.")

    # ========================================================
    # 2. EXTRACTION DU CV
    # ========================================================

    if isinstance(cv_source, (str, Path)):

        cv_path = Path(cv_source)

        if not cv_path.exists():
            raise FileNotFoundError(
                f"Fichier CV introuvable : {cv_path}"
            )

        if not cv_path.is_file():
            raise ValueError(
                f"Le chemin n'est pas un fichier : {cv_path}"
            )

        resume_text = extract_resume_text(cv_path)

    else:
        resume_text = str(cv_source)

    if not resume_text.strip():
        raise ValueError("Le texte du CV est vide.")

    # ========================================================
    # 3. DETECTION + TRADUCTION CV
    # ========================================================

    cv_language = detect_language(resume_text)

    original_resume_text = resume_text

    if cv_language == "fr":
        resume_text = translate_to_english(resume_text)

    # ========================================================
    # 4. DETECTION + TRADUCTION JOB
    # ========================================================

    original_job_description = job_description

    job_language = detect_language(job_description)

    if job_language == "fr":
        job_description = translate_to_english(job_description)

    # ========================================================
    # 5. STRUCTURATION CV + JOB
    # ========================================================

    cv_data = extract_cv_information(
        resume_text
    )

    job_data = extract_job_information(
        job_description
    )

    # ========================================================
    # 6. FUSION CV + JOB
    # ========================================================

    candidate = merge_cv_job(
        cv_data=cv_data,
        job_data=job_data
    )

    candidate_dict = candidate.model_dump()

    # ========================================================
    # 7. PREDICTION + SHAP + LIME + OLLAMA
    # ========================================================

    ml_result = run_pipeline(
        candidate=candidate_dict,
        model_name=model_name,
        shap_top_n=shap_top_n,
        lime_num_features=lime_num_features,
        lime_num_samples=lime_num_samples
    )

    # ========================================================
    # 8. RESULTAT FINAL
    # ========================================================

    prediction = ml_result.get(
        "prediction",
        {}
    )

    return {

        # ----------------------------------------------------
        # Modèle
        # ----------------------------------------------------

        "model_used": model_name,

        # ----------------------------------------------------
        # Prediction
        # ----------------------------------------------------

        "prediction": prediction,

        "probability_match": prediction.get(
            "probability_match"
        ),

        # ----------------------------------------------------
        # CV structuré
        # ----------------------------------------------------

        "structured_cv": cv_data.model_dump(),

        # ----------------------------------------------------
        # Job structuré
        # ----------------------------------------------------

        "structured_job": job_data.model_dump(),

        # ----------------------------------------------------
        # CV + Job fusionnés
        # ----------------------------------------------------

        "candidate": candidate_dict,

        # ----------------------------------------------------
        # SHAP
        # ----------------------------------------------------

        "shap": {
            "factors": ml_result.get(
                "shap",
                []
            ),

            "explanation": ml_result.get(
                "shap_explanation"
            )
        },

        # ----------------------------------------------------
        # LIME
        # ----------------------------------------------------

        "lime": {
            "factors": ml_result.get(
                "lime",
                []
            ),

            "explanation": ml_result.get(
                "lime_explanation"
            )
        },

        # ----------------------------------------------------
        # Langues
        # ----------------------------------------------------

        "languages": {
            "cv": cv_language,
            "job": job_language
        },

        # ----------------------------------------------------
        # Textes originaux
        # ----------------------------------------------------

        "original_cv": original_resume_text,

        "original_job": original_job_description,

        # ----------------------------------------------------
        # Textes traduits
        # ----------------------------------------------------

        "translated_cv": resume_text,

        "translated_job": job_description
    }