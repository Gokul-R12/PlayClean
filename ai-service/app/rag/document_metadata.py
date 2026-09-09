"""
PlayClean Official Anti-Doping Document Metadata Registry
Stores authoritative metadata for official WADA and NADA India regulatory documents.
Strictly excludes unofficial blogs or unverified summaries.
"""

from typing import Dict, Any, Optional

OFFICIAL_DOCUMENT_METADATA: Dict[str, Dict[str, Any]] = {
    "2025-Prohibited-List-1-2.pdf": {
        "title": "The 2025 Prohibited List International Standard",
        "short_title": "WADA 2025 Prohibited List",
        "organization": "World Anti-Doping Agency (WADA)",
        "source": "WADA",
        "authority": "WADA International Standard",
        "effective_date": "2025-01-01",
        "publication_date": "2024-10-01",
        "source_url": "https://www.wada-ama.org/en/prohibited-list",
        "official_citation": "WADA 2025 Prohibited List International Standard",
        "primary_topics": [
            "prohibited_list",
            "anabolic_agents",
            "peptide_hormones",
            "beta_2_agonists",
            "hormone_modulators",
            "diuretics",
            "stimulants",
            "narcotics",
            "cannabinoids",
            "glucocorticoids"
        ]
    },
    "Amendment-to-NADA-Rules-2021.pdf": {
        "title": "National Anti-Doping Agency Anti-Doping Rules 2021 (with Amendments)",
        "short_title": "NADA India Anti-Doping Rules 2021",
        "organization": "National Anti-Doping Agency India (NADA)",
        "source": "NADA India",
        "authority": "NADA India Anti-Doping Rules",
        "effective_date": "2021-01-01",
        "publication_date": "2021-01-01",
        "source_url": "https://www.nadaindia.org/",
        "official_citation": "NADA India Anti-Doping Rules 2021",
        "primary_topics": [
            "strict_liability",
            "anti_doping_rule_violations",
            "testing_procedures",
            "whereabouts",
            "sanctions",
            "sample_collection",
            "athlete_biological_passport"
        ]
    },
    "TUE-Procedure-website-2.pdf": {
        "title": "Therapeutic Use Exemptions (TUE) Application Procedure & Guidelines",
        "short_title": "NADA India TUE Guidelines",
        "organization": "National Anti-Doping Agency India (NADA)",
        "source": "NADA India",
        "authority": "NADA India TUE Guidelines",
        "effective_date": "2023-01-01",
        "publication_date": "2023-01-01",
        "source_url": "https://www.nadaindia.org/tue",
        "official_citation": "NADA India Therapeutic Use Exemptions Guidelines",
        "primary_topics": [
            "tue",
            "therapeutic_use_exemption",
            "medical_review",
            "retroactive_tue",
            "application_deadlines"
        ]
    },
    "Managing-the-Risk-of-Nutritional-Supplements_1.pdf": {
        "title": "Managing the Risk of Nutritional Supplements in Sport",
        "short_title": "NADA Nutritional Supplement Risk Advisory",
        "organization": "National Anti-Doping Agency India (NADA)",
        "source": "NADA India",
        "authority": "NADA India Nutritional Advisory",
        "effective_date": "2022-01-01",
        "publication_date": "2022-01-01",
        "source_url": "https://www.nadaindia.org/",
        "official_citation": "NADA India Nutritional Supplements Risk Management Advisory",
        "primary_topics": [
            "supplements",
            "supplement_contamination",
            "strict_liability",
            "third_party_testing"
        ]
    },
    "nada_india_athletes_guide_2026.pdf": {
        "title": "NADA India Athlete Anti-Doping Guide 2026",
        "short_title": "NADA India Athlete Guide 2026",
        "organization": "National Anti-Doping Agency India (NADA)",
        "source": "NADA India",
        "authority": "NADA India Educational Standard 2026",
        "effective_date": "2026-01-01",
        "publication_date": "2026-01-01",
        "source_url": "https://www.nadaindia.org/",
        "official_citation": "NADA India Athlete Anti-Doping Guide 2026",
        "primary_topics": [
            "strict_liability",
            "prohibited_list",
            "tue",
            "sample_collection",
            "dco_protocol",
            "medicine_safety"
        ]
    }
}


def get_document_metadata(filename: str) -> Dict[str, Any]:
    """
    Returns authoritative metadata for an indexed document.
    Falls back to safe default metadata if an unlisted document is provided.
    """
    if filename in OFFICIAL_DOCUMENT_METADATA:
        return dict(OFFICIAL_DOCUMENT_METADATA[filename])

    # Default fallback for new official documents
    clean_name = filename.replace(".pdf", "").replace("-", " ").replace("_", " ")
    return {
        "title": clean_name,
        "short_title": clean_name,
        "organization": "National Anti-Doping Agency India (NADA)",
        "source": "NADA India",
        "authority": "NADA India / WADA International Standard",
        "effective_date": "2026-01-01",
        "publication_date": "2026-01-01",
        "source_url": "https://www.nadaindia.org/",
        "official_citation": f"Official Anti-Doping Document ({filename})",
        "primary_topics": ["general"]
    }
