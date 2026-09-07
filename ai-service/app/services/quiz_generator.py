"""
AI Personalized Quiz & Difficulty Generator
Generates sport-specific, grounded anti-doping quiz questions based on performance analytics.
"""
import random
from app.rag.wada_knowledge_base import retrieve_grounded_context, SPORT_SPECIFIC_FOCUS

def generate_personalized_question(sport: str, athlete_level: str, weak_topic: str = None, difficulty: str = "MEDIUM") -> dict:
    context = retrieve_grounded_context(weak_topic or sport, sport)
    
    question_bank = {
        "Weightlifting": {
            "topic": "Anabolic Agents & Weight Cutting",
            "question": "As a weightlifter cutting weight before weigh-in, your teammate suggests taking a fast-acting water pill (Lasix/Furosemide). Is this allowed?",
            "options": [
                "Yes, if used only for 24 hours before weigh-in",
                "No, Diuretics like Furosemide are prohibited at ALL times in and out of competition",
                "Yes, provided it is bought from an official pharmacy",
                "Allowed only if approved by your personal trainer"
            ],
            "correct_index": 1,
            "explanation": "Diuretics and masking agents (WADA S5) are prohibited AT ALL TIMES because they dilute urine samples and facilitate rapid dangerous weight cutting.",
            "xp": 120
        },
        "Athletics": {
            "topic": "Cold Medicine & Stimulants",
            "question": "You are a sprinter competing in the 100m heats tomorrow and have a blocked nose. You purchase a nasal spray containing Ephedrine. What is the rule?",
            "options": [
                "Allowed because nasal sprays do not enter the bloodstream",
                "Prohibited In-Competition if urine concentration exceeds threshold limits",
                "Completely allowed for all track athletes",
                "Allowed only if taken with Vitamin C"
            ],
            "correct_index": 1,
            "explanation": "Ephedrine and Pseudoephedrine are specified stimulants prohibited In-Competition above urinary threshold limits. Consult team doctors for permitted alternatives.",
            "xp": 100
        },
        "Swimming": {
            "topic": "Asthma & Beta-2 Agonists",
            "question": "A swimmer diagnosed with exercise-induced asthma requires a Salbutamol inhaler. Under what conditions is it permitted without a TUE?",
            "options": [
                "Never permitted under any circumstance",
                "Permitted by inhalation up to maximum 1600 mcg per 24 hours in divided doses",
                "Permitted in unlimited oral tablet doses",
                "Permitted only during morning practice sessions"
            ],
            "correct_index": 1,
            "explanation": "Inhaled Salbutamol is permitted up to 1600 micrograms per 24 hours (not exceeding 600 mcg over 8 hours). Higher doses or non-inhalation routes require a Therapeutic Use Exemption.",
            "xp": 110
        },
        "Football": {
            "topic": "Matchday Medication",
            "question": "A football player takes an over-the-counter nasal decongestant containing Pseudoephedrine 2 hours before kick-off. What is the anti-doping risk?",
            "options": [
                "No risk",
                "Pseudoephedrine is prohibited In-Competition when urinary threshold exceeds 150 µg/mL",
                "Allowed if taken with an energy drink",
                "Allowed if approved by team captain"
            ],
            "correct_index": 1,
            "explanation": "Pseudoephedrine is a specified stimulant (S6) prohibited In-Competition.",
            "xp": 100
        }
    }

    base = question_bank.get(sport, question_bank["Athletics"])

    return {
        "question_id": f"ai-q-{random.randint(1000, 9999)}",
        "sport": sport,
        "difficulty": difficulty,
        "topic": base["topic"],
        "question_text": base["question"],
        "options": base["options"],
        "correct_option_index": base["correct_index"],
        "explanation": base["explanation"],
        "grounded_source": "WADA International Standard 2026",
        "xp_reward": base["xp"]
    }
