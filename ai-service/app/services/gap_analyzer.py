"""
Knowledge Gap Analyzer Service
Detects weak knowledge areas from athlete scores and constructs personalized learning paths.
"""

def analyze_knowledge_gaps(performance_data: dict) -> dict:
    scores = {
        "Medicine Safety": performance_data.get("medicine_safety", 70),
        "Therapeutic Use Exemption (TUE)": performance_data.get("tue", 60),
        "Testing Procedures": performance_data.get("testing", 75),
        "Prohibited Substances": performance_data.get("prohibited_substances", 65)
    }

    # Find topic with lowest score
    sorted_topics = sorted(scores.items(), key=lambda x: x[1])
    weakest_topic, lowest_score = sorted_topics[0]

    gap_repair_required = lowest_score < 70

    recommendations = []
    if gap_repair_required:
        recommendations.append({
            "type": "GAP_REPAIR_QUEST",
            "topic": weakest_topic,
            "current_mastery": f"{lowest_score}%",
            "suggested_action": f"Complete 3-minute targeted quest on {weakest_topic} to boost your mastery above 75%.",
            "xp_bonus": 120
        })

    recommendations.append({
        "type": "DAILY_SCENARIO",
        "topic": "Testing Procedures",
        "current_mastery": f"{scores['Testing Procedures']}%",
        "suggested_action": "Practice realistic sample collection decision-making scenario.",
        "xp_bonus": 150
    })

    return {
        "athlete_id": performance_data.get("athlete_id"),
        "primary_knowledge_gap": weakest_topic,
        "lowest_score": lowest_score,
        "gap_repair_needed": gap_repair_required,
        "personalized_recommendations": recommendations
    }
