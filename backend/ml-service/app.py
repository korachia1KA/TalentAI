from pathlib import Path
import tempfile
import shutil

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse

from src.pipeline.pipeline_unified import run_complete_pipeline


# ============================================================
# CONFIGURATION
# ============================================================

app = FastAPI(
    title="TalentAI ML Service",
    description="Service de screening intelligent des CV",
    version="1.0.0"
)


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/health")
def health_check():

    return {
        "status": "UP",
        "service": "TalentAI ML Service"
    }


# ============================================================
# SCREEN CV
# ============================================================

@app.post("/api/v1/screen")
async def screen_candidate(
    cv: UploadFile = File(...),
    job_description: str = Form(...),
    model_name: str = Form("catboost")
):

    # ========================================================
    # 1. VALIDATION CV
    # ========================================================

    if not cv.filename:
        raise HTTPException(
            status_code=400,
            detail="Aucun fichier CV fourni."
        )

    # Extensions autorisées

    allowed_extensions = {
        ".pdf",
        ".docx",
        ".txt"
    }

    extension = Path(
        cv.filename
    ).suffix.lower()

    if extension not in allowed_extensions:

        raise HTTPException(
            status_code=400,
            detail=(
                "Format CV non supporté. "
                "Formats acceptés : PDF, DOCX, TXT."
            )
        )

    # ========================================================
    # 2. VALIDATION JOB
    # ========================================================

    if not job_description or not job_description.strip():

        raise HTTPException(
            status_code=400,
            detail="La description du poste est vide."
        )

    # ========================================================
    # 3. VALIDATION MODEL
    # ========================================================

    allowed_models = {
        "logistic_regression",
        "random_forest",
        "xgboost",
        "lightgbm",
        "catboost"
    }

    if model_name not in allowed_models:

        raise HTTPException(
            status_code=400,
            detail={
                "message": "Modèle inconnu.",
                "available_models": list(
                    allowed_models
                )
            }
        )

    # ========================================================
    # 4. FICHIER TEMPORAIRE
    # ========================================================

    temp_path = None

    try:

        # Créer un fichier temporaire
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=extension
        ) as temp_file:

            temp_path = Path(
                temp_file.name
            )

            shutil.copyfileobj(
                cv.file,
                temp_file
            )

        # ====================================================
        # 5. EXECUTION PIPELINE
        # ====================================================

        result = run_complete_pipeline(
            cv_source=temp_path,
            job_description=job_description,
            model_name=model_name,
            shap_top_n=10,
            lime_num_features=10,
            lime_num_samples=300
        )

        # ====================================================
        # 6. RESPONSE
        # ====================================================

        return JSONResponse(
            content=result
        )

    except FileNotFoundError as e:

        raise HTTPException(
            status_code=500,
            detail=f"Fichier ou artefact introuvable : {str(e)}"
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except Exception as e:

        print(
            f"[ERROR] ML pipeline : {str(e)}"
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Erreur interne pendant "
                "l'exécution du pipeline ML."
            )
        )

    finally:

        # ====================================================
        # 7. SUPPRESSION FICHIER TEMPORAIRE
        # ====================================================

        if temp_path is not None:

            try:

                if temp_path.exists():
                    temp_path.unlink()

            except Exception as e:

                print(
                    f"[WARNING] Impossible de supprimer "
                    f"le fichier temporaire : {e}"
                )


# ============================================================
# SCREEN CV AVEC TOUS LES MODELES
# ============================================================

@app.post("/api/v1/screen/all")
async def screen_candidate_all_models(
    cv: UploadFile = File(...),
    job_description: str = Form(...)
):

    # ========================================================
    # 1. VALIDATION CV
    # ========================================================

    if not cv.filename:
        raise HTTPException(
            status_code=400,
            detail="Aucun fichier CV fourni."
        )

    allowed_extensions = {
        ".pdf",
        ".docx",
        ".txt"
    }

    extension = Path(cv.filename).suffix.lower()

    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=(
                "Format CV non supporté. "
                "Formats acceptés : PDF, DOCX, TXT."
            )
        )

    # ========================================================
    # 2. VALIDATION JOB
    # ========================================================

    if not job_description or not job_description.strip():
        raise HTTPException(
            status_code=400,
            detail="La description du poste est vide."
        )

    # ========================================================
    # 3. MODELES
    # ========================================================

    models = [
        "logistic_regression",
        "random_forest",
        "xgboost",
        "lightgbm",
        "catboost"
    ]

    temp_path = None

    try:

        # ====================================================
        # 4. CREATION FICHIER TEMPORAIRE
        # ====================================================

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=extension
        ) as temp_file:

            temp_path = Path(temp_file.name)

            shutil.copyfileobj(
                cv.file,
                temp_file
            )

        # ====================================================
        # 5. EXECUTION DES 5 MODELES
        # ====================================================

        results = {}

        for model_name in models:

            print(
                f"\n{'=' * 70}"
            )

            print(
                f"EXECUTION MODELE : {model_name}"
            )

            print(
                f"{'=' * 70}"
            )

            result = run_complete_pipeline(
                cv_source=temp_path,
                job_description=job_description,
                model_name=model_name,
                shap_top_n=10,
                lime_num_features=10,
                lime_num_samples=300
            )

            results[model_name] = result

        # ====================================================
        # 6. REPONSE FINALE
        # ====================================================

        return JSONResponse(
            content={
                "success": True,
                "models_count": len(models),
                "models": models,
                "results": results
            }
        )

    except FileNotFoundError as e:

        raise HTTPException(
            status_code=500,
            detail=(
                f"Fichier ou artefact introuvable : {str(e)}"
            )
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except Exception as e:

        print(
            f"[ERROR] ML pipeline all models : {str(e)}"
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Erreur interne pendant "
                "l'exécution des modèles ML."
            )
        )

    finally:

        # ====================================================
        # 7. SUPPRESSION FICHIER TEMPORAIRE
        # ====================================================

        if temp_path is not None:

            try:

                if temp_path.exists():
                    temp_path.unlink()

            except Exception as e:

                print(
                    f"[WARNING] Impossible de supprimer "
                    f"le fichier temporaire : {e}"
                )


# ============================================================
# MODELS
# ============================================================

@app.get("/api/v1/models")
def available_models():

    return {
        "models": [
            "logistic_regression",
            "random_forest",
            "xgboost",
            "lightgbm",
            "catboost"
        ]
    }