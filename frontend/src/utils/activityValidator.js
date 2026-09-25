// Development-time validation utility for PlayClean Gamified Module Activities
// Validates data contracts across all 7 modules and reports missing fields

export function validateModuleActivities(moduleGames) {
  const errors = [];
  const warnings = [];

  if (!moduleGames || typeof moduleGames !== 'object') {
    errors.push('MODULE_GAMES dataset is missing or not an object');
    return { isValid: false, errors, warnings };
  }

  const moduleKeys = Object.keys(moduleGames);
  if (moduleKeys.length === 0) {
    errors.push('MODULE_GAMES contains no modules');
    return { isValid: false, errors, warnings };
  }

  for (const modId of moduleKeys) {
    const mod = moduleGames[modId];
    if (!mod.id) errors.push(`Module '${modId}' is missing 'id'`);
    if (!mod.title) errors.push(`Module '${modId}' is missing 'title'`);
    if (!mod.activities || !Array.isArray(mod.activities)) {
      errors.push(`Module '${modId}' is missing 'activities' array`);
      continue;
    }

    mod.activities.forEach((act, idx) => {
      const actId = act.id || `act-${idx}`;
      if (!act.type) {
        errors.push(`Module '${modId}', Activity '${actId}' is missing 'type'`);
        return;
      }

      // Check specific activity type contracts
      const normalizedType = act.type.replace(/-/g, '_');

      switch (normalizedType) {
        case 'visual_identify': {
          const items = act.items || act.products;
          if (!items || !Array.isArray(items) || items.length === 0) {
            errors.push(`Module '${modId}', Activity '${actId}' (visual_identify) is missing 'items' array`);
          } else {
            items.forEach((item, i) => {
              if (!item.id || !item.name) {
                errors.push(`Module '${modId}', Activity '${actId}' item[${i}] is missing 'id' or 'name'`);
              }
            });
          }
          break;
        }

        case 'missing_word': {
          if (!act.sentenceBefore) {
            errors.push(`Module '${modId}', Activity '${actId}' (missing_word) is missing 'sentenceBefore'`);
          }
          if (!act.correctWord) {
            errors.push(`Module '${modId}', Activity '${actId}' (missing_word) is missing 'correctWord'`);
          }
          if (!act.options || !Array.isArray(act.options) || act.options.length === 0) {
            errors.push(`Module '${modId}', Activity '${actId}' (missing_word) is missing 'options' array`);
          }
          break;
        }

        case 'matching': {
          const pairs = act.pairs;
          if (!pairs || !Array.isArray(pairs) || pairs.length < 2) {
            errors.push(`Module '${modId}', Activity '${actId}' (matching) must have at least 2 'pairs'`);
          } else {
            pairs.forEach((p, i) => {
              if (!p.left || !p.right) {
                errors.push(`Module '${modId}', Activity '${actId}' pair[${i}] is missing 'left' or 'right'`);
              }
            });
          }
          break;
        }

        case 'sorting': {
          if (!act.bucketA || (!act.bucketA.name && !act.bucketA.label)) {
            errors.push(`Module '${modId}', Activity '${actId}' (sorting) is missing 'bucketA'`);
          }
          if (!act.bucketB || (!act.bucketB.name && !act.bucketB.label)) {
            errors.push(`Module '${modId}', Activity '${actId}' (sorting) is missing 'bucketB'`);
          }
          if (!act.items || !Array.isArray(act.items) || act.items.length === 0) {
            errors.push(`Module '${modId}', Activity '${actId}' (sorting) is missing 'items' array`);
          }
          break;
        }

        case 'medicine_check': {
          const medName = act.medicine?.medicineName || act.medicineName;
          const ingredients = act.medicine?.activeIngredients || act.ingredients;
          const decisions = act.decisions || act.options;

          if (!medName) {
            errors.push(`Module '${modId}', Activity '${actId}' (medicine_check) is missing 'medicine.medicineName'`);
          }
          if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
            errors.push(`Module '${modId}', Activity '${actId}' (medicine_check) is missing 'medicine.activeIngredients'`);
          }
          if (!decisions || !Array.isArray(decisions) || decisions.length === 0) {
            errors.push(`Module '${modId}', Activity '${actId}' (medicine_check) is missing 'decisions' array`);
          }
          break;
        }

        case 'supplement_detective': {
          const lines = act.supplement?.lines || act.lines || act.ingredients;
          if (!lines || !Array.isArray(lines) || lines.length === 0) {
            errors.push(`Module '${modId}', Activity '${actId}' (supplement_detective) is missing lines/ingredients array`);
          }
          break;
        }

        case 'scenario_decision': {
          const situation = act.situation || act.context;
          const options = act.options || act.choices;
          if (!situation) {
            errors.push(`Module '${modId}', Activity '${actId}' (scenario_decision) is missing 'situation' / 'context'`);
          }
          if (!options || !Array.isArray(options) || options.length === 0) {
            errors.push(`Module '${modId}', Activity '${actId}' (scenario_decision) is missing 'options' / 'choices'`);
          }
          break;
        }

        default:
          warnings.push(`Module '${modId}', Activity '${actId}' has unverified type '${act.type}'`);
          break;
      }
    });
  }

  const isValid = errors.length === 0;

  if (import.meta.env?.DEV) {
    if (!isValid) {
      console.error('❌ [PlayClean Activity Validator] Schema validation failed:', errors);
    } else {
      console.log('✅ [PlayClean Activity Validator] All module activities passed schema validation.');
    }
  }

  return { isValid, errors, warnings };
}

export default validateModuleActivities;
