import json
import requests
from typing import List, Optional

from pydantic import BaseModel, Field, ConfigDict


# ============================================================
# CONFIGURATION OLLAMA
# ============================================================

OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = "llama3.2"


# ============================================================
# SCHEMA FINAL DES INFORMATIONS DU CV
# ============================================================

class CVData(BaseModel):

    # Interdire tout champ supplémentaire
    model_config = ConfigDict(extra="forbid")

    # Texte structuré construit par Python
    resume_text: str = ""

    # Compétences techniques
    resume_skills: List[str] = Field(
        default_factory=list
    )

    # Nombre d'années d'expérience
    experience_years: float = 0.0

    # Projets explicitement mentionnés
    projects: List[str] = Field(
        default_factory=list
    )

    # Certifications explicitement mentionnées
    certifications: List[str] = Field(
        default_factory=list
    )

    # Niveau d'éducation
    education_level: Optional[str] = None


# ============================================================
# SCHEMA INTERNE D'EXTRACTION
# ============================================================
#
# professional_summary :
# - peut être généré par le LLM
# - sert uniquement à construire resume_text
# - NE sera PAS présent dans CVData final
#
# experience :
# - sert uniquement à construire resume_text
# - NE sera PAS présent dans CVData final
#
# ============================================================

class CVExtraction(BaseModel):

    model_config = ConfigDict(extra="forbid")

    # Résumé utilisé UNIQUEMENT pour resume_text
    professional_summary: Optional[str] = None

    # Compétences
    resume_skills: List[str] = Field(
        default_factory=list
    )

    # Années d'expérience
    experience_years: float = 0.0

    # Responsabilités / réalisations
    experience: List[str] = Field(
        default_factory=list
    )

    # Projets
    projects: List[str] = Field(
        default_factory=list
    )

    # Certifications
    certifications: List[str] = Field(
        default_factory=list
    )

    # Education
    education_level: Optional[str] = None


# ============================================================
# APPEL OLLAMA
# ============================================================

def call_ollama(prompt: str) -> str:

    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False,
        "format": "json",
        "options": {
            "temperature": 0
        }
    }

    response = requests.post(
        OLLAMA_URL,
        json=payload,
        timeout=180
    )

    response.raise_for_status()

    result = response.json()

    return result["response"]


# ============================================================
# EXTRACTION DES INFORMATIONS DU CV
# ============================================================

def extract_cv_information(resume_text: str) -> CVData:

    prompt = f"""
You are a STRICT resume information extraction system.

Your task is to extract structured information from the CV.

============================================================
ABSOLUTE SOURCE RULE
============================================================

The CV is the ONLY source of information.

You MUST use ONLY information contained in the CV.

You MUST NOT use external knowledge.

You MUST NOT use assumptions.

You MUST NOT use typical information associated with a profession.

You MUST NOT complete missing information.

You MUST NOT hallucinate.

Every extracted fact must be directly supported by the CV.

Before returning any factual value, ask yourself:

"Can I point to the exact information in the CV that supports
this value?"

If NO:

DO NOT RETURN IT.

============================================================
GENERAL RULES
============================================================

1. NEVER invent facts.

2. NEVER infer facts.

3. NEVER guess missing information.

4. NEVER add skills that are not explicitly mentioned.

5. NEVER add projects that are not explicitly mentioned.

6. NEVER add certifications that are not explicitly mentioned.

7. NEVER infer education level.

8. NEVER infer professional experience.

9. NEVER infer a specialization.

10. NEVER infer a job role.

11. NEVER use external knowledge.

12. Preserve the original wording whenever possible.

13. Do not change the meaning of the CV.

14. Do not add context that is not present.

15. Do not transform a responsibility into a project.

============================================================
PERSONAL INFORMATION
============================================================

Do NOT extract:

- candidate name
- email
- phone
- address
- LinkedIn
- nationality
- date of birth
- personal contact information

============================================================
PROFESSIONAL SUMMARY
============================================================

IMPORTANT:

Unlike the other fields, professional_summary MAY be generated.

However, it MUST be generated ONLY from facts explicitly
available in the CV.

The generated summary must NOT introduce any new fact.

You may combine facts that are explicitly present in the CV
into one short sentence.

You may use:

- explicitly stated job role
- explicitly stated experience
- explicitly stated skills
- explicitly stated specialization

ONLY if these facts actually appear in the CV.

Example:

CV contains:

"Software Engineer"

"10 years of experience"

Return:

"Candidate with 10 years of experience."

OR:

"Software Engineer with 10 years of experience."

Both are acceptable because both facts are explicitly
supported by the CV.

============================================================
IMPORTANT PROFESSIONAL SUMMARY RESTRICTION
============================================================

You are allowed to generate a professional summary.

BUT:

You MUST NOT introduce:

- new technologies
- new skills
- new job titles
- new specialization
- new experience
- new education
- new certifications
- new responsibilities

Example:

CV:

"Python, SQL, Docker"

DO NOT generate:

"Experienced Python backend engineer."

because "backend engineer" and "experienced" may not be
explicitly supported.

Instead:

"Candidate with experience in Python, SQL and Docker."

Only if the CV explicitly provides enough information to
support that statement.

If the CV contains an explicit professional summary, you may
use its information.

If no reliable summary can be created using only CV facts:

"Candidate"

This is a formatting fallback and contains no factual claim.

============================================================
RESUME SKILLS
============================================================

Extract ONLY technical skills explicitly mentioned.

Examples:

Python
Java
Spring Boot
SQL
Docker
TensorFlow
PyTorch
React
Angular
MySQL

Example:

CV:

"Developed a web application using React."

You may return:

[
    "React"
]

You MUST NOT automatically add:

"JavaScript"

unless JavaScript is explicitly mentioned.

Do NOT infer skills from:

- job title
- project
- responsibility
- education

If no technical skills are explicitly mentioned:

[]

============================================================
EXPERIENCE YEARS
============================================================

Extract professional experience years ONLY when:

1. Explicitly stated in the CV

OR

2. Reliably calculable from explicit employment dates.

Examples:

"10 years of experience" -> 10

"5+ years of experience" -> 5

"At least 3 years" -> 3

If explicit employment dates allow reliable calculation,
calculate the duration.

IMPORTANT:

Do NOT estimate.

Do NOT guess.

Do NOT infer experience from seniority.

Do NOT infer experience from a job title.

Do NOT count education.

If duration cannot be reliably determined:

0

============================================================
EXPERIENCE
============================================================

Extract ONLY professional responsibilities, achievements or
activities explicitly described in the CV.

Preserve the original wording as much as possible.

Do NOT invent responsibilities.

Do NOT create responsibilities from skills.

Do NOT create responsibilities from projects.

Do NOT include:

- company names
- job titles alone
- dates
- locations

Example:

CV:

"Software Engineer at ABC Company from 2019 to 2025.
Collaborated with cross-functional teams."

Return:

[
    "Collaborated with cross-functional teams."
]

============================================================
PROJECTS
============================================================

Extract ONLY projects explicitly identified as projects.

Valid sections include:

- Projects
- Academic Projects
- Personal Projects
- Professional Projects
- Project Experience

Example:

CV:

Projects:

"Book Recommendation System using Python and Hugging Face."

Return:

[
    "Book Recommendation System using Python and Hugging Face."
]

IMPORTANT:

Do NOT transform a responsibility into a project.

Example:

CV:

"Developed REST APIs for the company platform."

If this appears under Experience:

DO NOT create:

"REST API project"

unless the CV explicitly identifies it as a project.

If there are no explicit projects:

[]

============================================================
CERTIFICATIONS
============================================================

Extract ONLY certifications explicitly mentioned.

Example:

CV:

"Certifications:
AWS Certified Developer"

Return:

[
    "AWS Certified Developer"
]

Do NOT infer certifications.

If none:

[]

============================================================
EDUCATION LEVEL
============================================================

Extract the highest education level explicitly mentioned.

Allowed values ONLY:

"Bachelors"
"Masters"
"PhD"
"Other"
null

Examples:

"Bachelor's degree" -> "Bachelors"

"B.Sc." -> "Bachelors"

"Master's degree" -> "Masters"

"M.Sc." -> "Masters"

"Ph.D." -> "PhD"

"Doctorate" -> "PhD"

This normalization is allowed.

Do NOT infer education.

If no education information exists:

null

============================================================
OUTPUT
============================================================

Return EXACTLY this JSON structure:

{{
    "professional_summary": null,
    "resume_skills": [],
    "experience_years": 0,
    "experience": [],
    "projects": [],
    "certifications": [],
    "education_level": null
}}

IMPORTANT:

Return ONLY these fields.

Do NOT return resume_text.

Do NOT add any other fields.

============================================================
CV TO ANALYZE
============================================================

{resume_text}
"""

    # ========================================================
    # APPEL LLM
    # ========================================================

    response = call_ollama(prompt)

    # ========================================================
    # PARSING JSON
    # ========================================================

    try:

        data = json.loads(response)

    except json.JSONDecodeError as e:

        print("\nErreur JSON retourné par Ollama :")
        print(response)

        raise ValueError(
            f"Ollama n'a pas retourné un JSON valide : {e}"
        )

    # ========================================================
    # VERIFICATION EXACTE DES CHAMPS
    # ========================================================

    expected_fields = {
        "professional_summary",
        "resume_skills",
        "experience_years",
        "experience",
        "projects",
        "certifications",
        "education_level"
    }

    actual_fields = set(data.keys())

    # Champs manquants

    missing_fields = expected_fields - actual_fields

    if missing_fields:

        raise ValueError(
            f"Champs manquants dans la réponse Ollama : "
            f"{missing_fields}"
        )

    # Champs supplémentaires

    unexpected_fields = actual_fields - expected_fields

    if unexpected_fields:

        raise ValueError(
            f"Champs non autorisés retournés par Ollama : "
            f"{unexpected_fields}"
        )

    # ========================================================
    # VALIDATION EXTRACTION
    # ========================================================

    try:

        extracted = CVExtraction(**data)

    except Exception as e:

        print("\nErreur de validation Pydantic :")
        print(data)

        raise ValueError(
            f"Structure d'extraction invalide : {e}"
        )

    # ========================================================
    # CONSTRUCTION DU CV FINAL
    # ========================================================

    cv_data = CVData(
        resume_skills=extracted.resume_skills,
        experience_years=extracted.experience_years,
        projects=extracted.projects,
        certifications=extracted.certifications,
        education_level=extracted.education_level
    )

    # ========================================================
    # CONSTRUCTION DE resume_text
    # ========================================================

    cv_data.resume_text = build_resume_text(
        professional_summary=extracted.professional_summary,
        resume_skills=extracted.resume_skills,
        experience_years=extracted.experience_years,
        experience=extracted.experience,
        projects=extracted.projects,
        certifications=extracted.certifications
    )

    return cv_data


# ============================================================
# CONSTRUCTION STRICTE DE resume_text
# ============================================================

def build_resume_text(
    professional_summary: Optional[str],
    resume_skills: List[str],
    experience_years: float,
    experience: List[str],
    projects: List[str],
    certifications: List[str]
) -> str:

    sections = []

    # ========================================================
    # PROFESSIONAL SUMMARY
    # ========================================================

    # Le résumé peut être généré par le LLM,
    # mais il est stocké UNIQUEMENT dans resume_text.

    if professional_summary:

        sections.append(
            "Professional Summary:\n"
            + professional_summary.strip()
        )

    else:

        # Fallback minimal sans information factuelle inventée
        sections.append(
            "Professional Summary:\n"
            "Candidate"
        )

    # ========================================================
    # SKILLS
    # ========================================================

    if resume_skills:

        sections.append(
            "Skills:\n"
            + ", ".join(
                skill.strip()
                for skill in resume_skills
                if skill.strip()
            )
        )

    # ========================================================
    # EXPERIENCE
    # ========================================================

    if experience:

        experience_text = "\n".join(
            f"- {item.strip()}"
            for item in experience
            if item.strip()
        )

        if experience_text:

            sections.append(
                "Experience:\n"
                + experience_text
            )

    # ========================================================
    # PROJECTS
    # ========================================================

    if projects:

        projects_text = "\n".join(
            f"- {project.strip()}"
            for project in projects
            if project.strip()
        )

        if projects_text:

            sections.append(
                "Projects:\n"
                + projects_text
            )

    # ========================================================
    # CERTIFICATIONS
    # ========================================================

    if certifications:

        certifications_text = "\n".join(
            f"- {certification.strip()}"
            for certification in certifications
            if certification.strip()
        )

        if certifications_text:

            sections.append(
                "Certifications:\n"
                + certifications_text
            )

    else:

        sections.append(
            "Certifications:\n"
            "None"
        )

    # ========================================================
    # RESULTAT FINAL
    # ========================================================

    return "\n\n".join(sections)


# ============================================================
# CONVERSION VERS LE FORMAT DU MODELE ML
# ============================================================

def cv_data_to_dict(cv_data: CVData):

    return {

        "resume_text": cv_data.resume_text,

        "resume_skills": ", ".join(
            cv_data.resume_skills
        ),

        "experience_years": cv_data.experience_years,

        "projects": (
            ";".join(cv_data.projects)
            if cv_data.projects
            else ""
        ),

        "certifications": (
            ";".join(cv_data.certifications)
            if cv_data.certifications
            else ""
        ),

        "education_level": cv_data.education_level
    }


