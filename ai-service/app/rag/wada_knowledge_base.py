"""
WADA / NADA Verified Knowledge Base & Retrieval System (RAG Grounding Layer)
Ensures generated anti-doping questions and scenario options are strictly retrieved from official rules.
"""

WADA_OFFICIAL_RULES = {
    "Strict Liability": {
        "rule": "An athlete is strictly responsible for any prohibited substance, its metabolites, or markers found in their specimen.",
        "details": "Lack of intent, fault, negligence, or knowledge is not a defense to an anti-doping rule violation (ADRV)."
    },
    "Therapeutic Use Exemption (TUE)": {
        "rule": "Athletes with documented medical conditions requiring a prohibited substance must obtain an approved TUE prior to taking the substance.",
        "details": "Emergency TUEs are granted retroactively only under acute life-threatening situations."
    },
    "In-Competition vs Out-of-Competition": {
        "rule": "In-competition starts at 11:59 PM on the day before a competition through the end of sample collection.",
        "details": "Substances like Stimulants (S6), Narcotics (S7), Cannabinoids (S8), and Glucocorticoids (S9) are prohibited In-Competition."
    },
    "Sample Collection & DCO Procedure": {
        "rule": "Upon notification by a Doping Control Officer (DCO) or Chaperone, the athlete must remain under direct continuous observation.",
        "details": "Failure or refusal without compelling justification to submit to sample collection after notification constitutes an ADRV."
    },
    "Supplement Risk": {
        "rule": "Dietary supplements are not regulated like pharmaceuticals and carry high contamination risks.",
        "details": "Athletes use supplements at their own risk under the principle of Strict Liability."
    }
}

SPORT_SPECIFIC_FOCUS = {
    "Weightlifting": ["Anabolic Agents", "SARMs", "Diuretics", "TUE"],
    "Athletics": ["Stimulants", "EPO", "Glucocorticoids", "Sample Collection"],
    "Football": ["Stimulants", "Cannabinoids", "Corticosteroids", "TUE"],
    "Cricket": ["Stimulants", "Beta-blockers", "Diuretics", "Strict Liability"],
    "Swimming": ["Beta-2 Agonists", "Asthma Inhalers", "Growth Hormones", "TUE"],
    "Boxing": ["Diuretics (Weight cutting)", "Stimulants", "Analgesics", "Testing"]
}

def retrieve_grounded_context(query: str, sport: str = "Athletics") -> dict:
    """RAG Retrieval helper: returns verified WADA facts matching query and sport."""
    relevant_facts = []
    for key, data in WADA_OFFICIAL_RULES.items():
        if key.lower() in query.lower() or any(term.lower() in data["rule"].lower() for term in query.split()):
            relevant_facts.append({"topic": key, "rule": data["rule"], "details": data["details"]})
    
    if not relevant_facts:
        relevant_facts.append(WADA_OFFICIAL_RULES["Strict Liability"])

    return {
        "sport": sport,
        "recommended_focus": SPORT_SPECIFIC_FOCUS.get(sport, ["Medicine Safety", "TUE"]),
        "retrieved_facts": relevant_facts,
        "authority": "WADA International Standard 2026 / NADA India"
    }
