from pathlib import Path
import json

from pipeline.pipeline_unified import run_complete_pipeline


# ============================================================
# CONFIGURATION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

CV_PATH = (
    BASE_DIR
    / "data"
    / "cv"
    / "CV_IT_Data_Scientist_EN.docx"
)

JOB_DESCRIPTION = """
We are looking for a Python Developer.

Requirements:
- Python
- FastAPI
- REST API
- SQL
- PostgreSQL
- Git
- Docker

The candidate should have at least 2 years of experience
in software development.

Responsibilities:
- Develop backend applications using Python and FastAPI.
- Design and consume REST APIs.
- Work with PostgreSQL databases.
- Write clean and maintainable code.
- Collaborate with the development team.
"""


# ============================================================
# TEST
# ============================================================

def main():

    print("\n")
    print("=" * 80)
    print("TEST COMPLET TALENTAI")
    print("=" * 80)

    print(f"\nCV : {CV_PATH}")
    print("JOB : Python Developer")
    print("MODEL : catboost")

    # --------------------------------------------------------
    # Vérification CV
    # --------------------------------------------------------

    if not CV_PATH.exists():

        raise FileNotFoundError(
            f"CV introuvable : {CV_PATH}"
        )

    # --------------------------------------------------------
    # Exécution
    # --------------------------------------------------------

    result = run_complete_pipeline(
        cv_source=CV_PATH,
        job_description=JOB_DESCRIPTION,
        model_name="catboost",
        shap_top_n=10,
        lime_num_features=10,
        lime_num_samples=300
    )

    # ========================================================
    # AFFICHAGE RESULTAT
    # ========================================================

    print("\n")
    print("=" * 80)
    print("RESULTAT FINAL")
    print("=" * 80)

    print("\nMODEL")
    print(result["model_used"])

    print("\nPREDICTION")
    print(
        json.dumps(
            result["prediction"],
            indent=4,
            ensure_ascii=False
        )
    )

    print("\nPROBABILITY MATCH")
    print(result["probability_match"])

    # --------------------------------------------------------
    # LANGUES
    # --------------------------------------------------------

    print("\nLANGUES")
    print(
        json.dumps(
            result["languages"],
            indent=4,
            ensure_ascii=False
        )
    )

    # --------------------------------------------------------
    # CV STRUCTURE
    # --------------------------------------------------------

    print("\nCV STRUCTURE")
    print(
        json.dumps(
            result["structured_cv"],
            indent=4,
            ensure_ascii=False
        )
    )

    # --------------------------------------------------------
    # JOB STRUCTURE
    # --------------------------------------------------------

    print("\nJOB STRUCTURE")
    print(
        json.dumps(
            result["structured_job"],
            indent=4,
            ensure_ascii=False
        )
    )

    # --------------------------------------------------------
    # SHAP
    # --------------------------------------------------------

    print("\nSHAP FACTORS")

    print(
        json.dumps(
            result["shap"]["factors"],
            indent=4,
            ensure_ascii=False
        )
    )

    print("\nSHAP EXPLANATION")

    print(
        result["shap"]["explanation"]
    )

    # --------------------------------------------------------
    # LIME
    # --------------------------------------------------------

    print("\nLIME FACTORS")

    print(
        json.dumps(
            result["lime"]["factors"],
            indent=4,
            ensure_ascii=False
        )
    )

    print("\nLIME EXPLANATION")

    print(
        result["lime"]["explanation"]
    )

    # ========================================================
    # SAUVEGARDE JSON
    # ========================================================

    output_path = Path(
        "../results/test_pipeline_result.json"
    )

    output_path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    with open(
        output_path,
        "w",
        encoding="utf-8"
    ) as f:

        json.dump(
            result,
            f,
            indent=4,
            ensure_ascii=False,
            default=str
        )

    print("\n")
    print("=" * 80)
    print("TEST TERMINE")
    print("=" * 80)

    print(
        f"\nRésultat sauvegardé dans : {output_path}"
    )


if __name__ == "__main__":
    main()

