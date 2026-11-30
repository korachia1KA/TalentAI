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
    / "CV_IT_Fullstack_Developer_FR.docx"
)

JOB_DESCRIPTION = """
Nous recherchons un développeur Python pour rejoindre notre équipe.

Profil recherché :

- Bonne maîtrise du langage Python.
- Expérience avec FastAPI.
- Bonne connaissance des API REST.
- Maîtrise de SQL.
- Expérience avec PostgreSQL.
- Utilisation de Git et GitHub.
- Connaissance de Docker.
- Le candidat doit avoir au moins 2 ans d'expérience
  en développement logiciel.

Responsabilités :

- Développer des applications backend avec Python et FastAPI.
- Concevoir, développer et consommer des API REST.
- Travailler avec des bases de données PostgreSQL.
- Écrire du code propre, maintenable et documenté.
- Participer à la conception de nouvelles fonctionnalités.
- Collaborer avec les autres membres de l'équipe de développement.
- Corriger les bugs et améliorer les performances des applications.
"""


# ============================================================
# TEST COMPLET
# ============================================================

def main():

    print("\n")
    print("=" * 80)
    print("TEST COMPLET TALENTAI - CV + JOB FRANÇAIS")
    print("=" * 80)

    print(f"\nCV    : {CV_PATH}")
    print("JOB   : Développeur Python")
    print("LANGUE JOB : Français")
    print("MODEL : catboost")

    # ========================================================
    # 1. VÉRIFICATION DU CV
    # ========================================================

    if not CV_PATH.exists():

        raise FileNotFoundError(
            f"CV introuvable : {CV_PATH}"
        )

    if not CV_PATH.is_file():

        raise ValueError(
            f"Le chemin n'est pas un fichier : {CV_PATH}"
        )

    # ========================================================
    # 2. EXÉCUTION DU PIPELINE COMPLET
    # ========================================================

    print("\n")
    print("=" * 80)
    print("LANCEMENT DU PIPELINE")
    print("=" * 80)

    result = run_complete_pipeline(
        cv_source=CV_PATH,
        job_description=JOB_DESCRIPTION,
        model_name="catboost",
        shap_top_n=10,
        lime_num_features=10,
        lime_num_samples=300
    )

    # ========================================================
    # 3. RESULTAT FINAL
    # ========================================================

    print("\n")
    print("=" * 80)
    print("RESULTAT FINAL")
    print("=" * 80)

    # --------------------------------------------------------
    # MODEL
    # --------------------------------------------------------

    print("\nMODEL")
    print("-" * 80)

    print(result["model_used"])

    # --------------------------------------------------------
    # PREDICTION
    # --------------------------------------------------------

    print("\nPREDICTION")
    print("-" * 80)

    print(
        json.dumps(
            result["prediction"],
            indent=4,
            ensure_ascii=False
        )
    )

    # --------------------------------------------------------
    # PROBABILITÉ
    # --------------------------------------------------------

    print("\nPROBABILITY MATCH")
    print("-" * 80)

    print(result["probability_match"])

    # ========================================================
    # 4. LANGUES
    # ========================================================

    print("\n")
    print("=" * 80)
    print("LANGUES DÉTECTÉES")
    print("=" * 80)

    print(
        json.dumps(
            result["languages"],
            indent=4,
            ensure_ascii=False
        )
    )

    # ========================================================
    # 5. CV STRUCTURÉ
    # ========================================================

    print("\n")
    print("=" * 80)
    print("CV STRUCTURÉ")
    print("=" * 80)

    print(
        json.dumps(
            result["structured_cv"],
            indent=4,
            ensure_ascii=False
        )
    )

    # ========================================================
    # 6. JOB STRUCTURÉ
    # ========================================================

    print("\n")
    print("=" * 80)
    print("JOB STRUCTURÉ")
    print("=" * 80)

    print(
        json.dumps(
            result["structured_job"],
            indent=4,
            ensure_ascii=False
        )
    )

    # ========================================================
    # 7. CANDIDAT FUSIONNÉ
    # ========================================================

    print("\n")
    print("=" * 80)
    print("CANDIDAT FUSIONNÉ")
    print("=" * 80)

    print(
        json.dumps(
            result["candidate"],
            indent=4,
            ensure_ascii=False
        )
    )

    # ========================================================
    # 8. SHAP
    # ========================================================

    print("\n")
    print("=" * 80)
    print("SHAP FACTORS")
    print("=" * 80)

    print(
        json.dumps(
            result["shap"]["factors"],
            indent=4,
            ensure_ascii=False
        )
    )

    print("\nSHAP EXPLANATION")
    print("-" * 80)

    print(
        result["shap"]["explanation"]
    )

    # ========================================================
    # 9. LIME
    # ========================================================

    print("\n")
    print("=" * 80)
    print("LIME FACTORS")
    print("=" * 80)

    print(
        json.dumps(
            result["lime"]["factors"],
            indent=4,
            ensure_ascii=False
        )
    )

    print("\nLIME EXPLANATION")
    print("-" * 80)

    print(
        result["lime"]["explanation"]
    )

    # ========================================================
    # 10. SAUVEGARDE DU RESULTAT
    # ========================================================

    output_path = Path(
        "../results/test_pipeline_fr_result.json"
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

    # ========================================================
    # 11. FIN
    # ========================================================

    print("\n")
    print("=" * 80)
    print("TEST TERMINÉ AVEC SUCCÈS")
    print("=" * 80)

    print(
        f"\nRésultat sauvegardé dans : {output_path}"
    )


if __name__ == "__main__":
    main()
