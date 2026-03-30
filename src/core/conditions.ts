import {Condition, FormValues} from "../types/schema";

export function evaluateCondition(condition: Condition, values: FormValues): boolean {
    const val = values[condition.field];
    switch (condition.Operator) {
        case 'equals': return val === condition.value;
        case 'notEquals': return val !== condition.value;
        case 'contains': return val.includes(condition.value);
        case 'notContains': return !val.includes(condition.value);
        case 'startsWith': return val.startsWith(condition.value);
        case 'endsWith': return val.endsWith(condition.value);
        case 'in': return condition.value.includes(val);
        case 'notIn': return !condition.value.includes(val);
        case 'isNull': return val === null;
        case 'isNotNull': return val !== null;
        case 'lessThan': return val < condition.value;
        case 'lessThanOrEqual': return val <= condition.value;
        case 'greaterThan': return val > condition.value;
        case 'greaterThanOrEqual': return val >= condition.value;
        case 'between': return val >= condition.value[0] && val <= condition.value[1];
        case 'notBetween': return val < condition.value[0] || val > condition.value[1];
        case 'and': return evaluateCondition(condition.value[0], values) && evaluateCondition(condition.value[1], values);
        case 'or': return evaluateCondition(condition.value[0], values) || evaluateCondition(condition.value[1], values);
        default:
            return false;
    }
}