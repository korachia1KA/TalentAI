import json
import requests
from typing import List, Optional

from pydantic import BaseModel, Field


# ============================================================
# CONFIGURATION OLLAMA
# ============================================================

OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = "llama3.2"


# ============================================================
# SCHEMA DES INFORMATIONS DU JOB
# ============================================================

class JobData(BaseModel):

    # Description du poste
    job_description: str = ""

    # Compétences explicitement demandées
    required_skills: List[str] = Field(
        default_factory=list
    )

    # Nombre d'années d'expérience demandées
    job_experience_required: float = 0.0

    # Intitulé du poste
    job_role: Optional[str] = None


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
# STRUCTURATION DU JOB
# ============================================================

def extract_job_information(job_input) -> JobData:

    # ========================================================
    # CONVERTIR L'ENTREE EN TEXTE
    # ========================================================

    if isinstance(job_input, dict):

        job_text = json.dumps(
            job_input,
            ensure_ascii=False,
            indent=2
        )

    elif isinstance(job_input, str):

        job_text = job_input

    else:

        raise TypeError(
            "job_input doit être un texte ou un dictionnaire JSON."
        )


    # ========================================================
    # PROMPT
    # ========================================================

    prompt = f"""
You are an expert job description parsing and structured
information extraction system.

Your task is to analyze the job description below and extract
ONLY information explicitly present in the input.

============================================================
STRICT RULES
============================================================

1. Use ONLY information explicitly present in the input.

2. NEVER invent information.

3. NEVER infer information that is not explicitly stated.

4. Do NOT add skills that are not mentioned.

5. Do NOT invent the job role.

6. Do NOT invent an experience requirement.

7. Do NOT interpret "preferred" skills as required skills.

8. Distinguish required skills from optional or preferred skills.

9. Return ONLY valid JSON.

10. Do NOT add explanations outside the JSON.

============================================================
FIELD DEFINITIONS
============================================================

job_description
---------------

Extract the main description of the job.

It should describe the responsibilities, missions,
activities or objectives of the position.

Do NOT include:

- company name
- candidate name
- email
- phone number
- address
- LinkedIn URL
- unnecessary metadata

Do NOT invent or rewrite information that is not present.

If no meaningful job description is available:

""

------------------------------------------------------------

required_skills
---------------

Extract ONLY skills explicitly required for the position.

Include explicitly mentioned:

- programming languages
- frameworks
- libraries
- databases
- cloud technologies
- development tools
- ML/DL technologies
- DevOps technologies
- technical methodologies

Example:

[
    "Python",
    "SQL",
    "Docker",
    "FastAPI"
]

IMPORTANT:

Only include skills explicitly required.

Do NOT include:

- inferred skills
- generic skills that are not explicitly mentioned
- optional skills
- preferred skills
- skills inferred from the job title

If no required skills are explicitly mentioned:

[]

------------------------------------------------------------

job_experience_required
-----------------------

Extract the minimum professional experience explicitly required.

Examples:

"3 years of experience" -> 3

"At least 5 years of experience" -> 5

"Minimum 2 years" -> 2

"5+ years" -> 5

If the job explicitly states a range:

"3-5 years of experience"

use:

3

because the minimum required experience is 3 years.

Do NOT count education as professional experience.

Do NOT infer experience from the job title.

If no experience requirement is explicitly mentioned:

0

------------------------------------------------------------

job_role
---------

Extract the exact job title explicitly present in the input.

Examples:

"Software Engineer" -> "Software Engineer"

"Data Scientist" -> "Data Scientist"

"Machine Learning Engineer" -> "Machine Learning Engineer"

Do NOT invent or normalize the role if it is not explicitly stated.

If no job role is explicitly available:

null

============================================================
IMPORTANT
============================================================

The input can be:

1. Plain text

OR

2. JSON containing job information.

If JSON is provided, extract information from the JSON content.

Do NOT simply copy all JSON fields.

Only return the four requested fields.

============================================================
OUTPUT FORMAT
============================================================

{{
    "job_description": "",
    "required_skills": [],
    "job_experience_required": 0,
    "job_role": null
}}

============================================================
JOB INPUT
============================================================

{job_text}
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
    # VALIDATION PYDANTIQUE
    # ========================================================

    try:

        job_data = JobData(**data)

    except Exception as e:

        print("\nErreur de validation Pydantic :")
        print(data)

        raise ValueError(
            f"Structure Job invalide : {e}"
        )


    return job_data


# ============================================================
# CONVERSION VERS LE FORMAT DU MODELE ML
# ============================================================

def job_data_to_dict(job_data: JobData):

    return {

        "job_description": job_data.job_description,

        "required_skills": ", ".join(
            job_data.required_skills
        ),

        "job_experience_required":
            job_data.job_experience_required,

        "job_role": job_data.job_role
    }

