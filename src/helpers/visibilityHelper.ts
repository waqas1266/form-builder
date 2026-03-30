import {Field, FormValues} from "../types/schema";
import {evaluateCondition} from "../core/conditions";

export function isVisible(
    field: Field,
    values: FormValues
): boolean {
    const rule = field.logic?.find((l) => l.type === 'visibility')
    if (!rule || rule.type !== 'visibility') return true;
    return rule.conditions.every((condition) => evaluateCondition(condition, values));
}