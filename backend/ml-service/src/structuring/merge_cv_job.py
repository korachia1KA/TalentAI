from typing import Optional

from pydantic import BaseModel, Field, ConfigDict

# ============================================================
# IMPORT DES DEUX STRUCTUREURS
# ============================================================

from src.structuring.llm_cv_structurer import (
    CVData,
    extract_cv_information
)

from src.structuring.llm_job_structurer import (
    JobData,
    extract_job_information
)


# ============================================================
# SCHEMA FINAL CV + JOB
# ============================================================

class CandidateData(BaseModel):

    model_config = ConfigDict(extra="forbid")

    # ========================================================
    # CV
    # ========================================================

    resume_text: str = ""

    resume_skills: list[str] = Field(
        default_factory=list
    )

    experience_years: float = 0.0

    projects: list[str] = Field(
        default_factory=list
    )

    certifications: list[str] = Field(
        default_factory=list
    )

    education_level: Optional[str] = None

    # ========================================================
    # JOB
    # ========================================================

    job_description: str = ""

    required_skills: list[str] = Field(
        default_factory=list
    )

    job_experience_required: float = 0.0

    job_role: Optional[str] = None


# ============================================================
# FUSION CV + JOB
# ============================================================

def merge_cv_job(
    cv_data: CVData,
    job_data: JobData
) -> CandidateData:

    candidate = CandidateData(

        # ====================================================
        # INFORMATIONS CV
        # ====================================================

        resume_text=cv_data.resume_text,

        resume_skills=cv_data.resume_skills,

        experience_years=cv_data.experience_years,

        projects=cv_data.projects,

        certifications=cv_data.certifications,

        education_level=cv_data.education_level,

        # ====================================================
        # INFORMATIONS JOB
        # ====================================================

        job_description=job_data.job_description,

        required_skills=job_data.required_skills,

        job_experience_required=(
            job_data.job_experience_required
        ),

        job_role=job_data.job_role
    )

    return candidate


# ============================================================
# PIPELINE COMPLETE
# ============================================================

def build_candidate(
    resume_text: str,
    job_input
) -> CandidateData:

    # ========================================================
    # 1. STRUCTURATION DU CV
    # ========================================================

    print("\n" + "=" * 70)
    print("STRUCTURATION DU CV")
    print("=" * 70)

    cv_data = extract_cv_information(
        resume_text
    )

    print("CV structuré avec succès.")

    # ========================================================
    # 2. STRUCTURATION DU JOB
    # ========================================================

    print("\n" + "=" * 70)
    print("STRUCTURATION DU JOB")
    print("=" * 70)

    job_data = extract_job_information(
        job_input
    )

    print("Job structuré avec succès.")

    # ========================================================
    # 3. FUSION
    # ========================================================

    print("\n" + "=" * 70)
    print("FUSION CV + JOB")
    print("=" * 70)

    candidate = merge_cv_job(
        cv_data=cv_data,
        job_data=job_data
    )

    print("CV + Job fusionnés avec succès.")

    return candidate


# ============================================================
# CONVERSION EN DICTIONNAIRE
# ============================================================

def candidate_to_dict(
    candidate: CandidateData
) -> dict:

    return candidate.model_dump()

