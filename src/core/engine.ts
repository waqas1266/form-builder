import {DependencyGraph, Field, FormValues} from "../types/schema";
import {evaluateCondition} from "./conditions";
import {isVisible} from "../helpers/visibilityHelper";
import {applyComputed} from "./compute";

export function getVisibleFields(
    fields: Field[],
    values: FormValues):
    Field[] {
    return fields.filter(field => isVisible(field, values))
}

export function runEngine(fields: Field[], values: FormValues, changedField: string, graph: DependencyGraph): FormValues {
        const affectedFields = graph[changedField] || []
        let updated: FormValues = {...values}

        fields.forEach((field) => {
            if (affectedFields.includes(field.id)) return true;
            const rule = field.logic?.find(
                (l) => l.type === 'compute'
            )

            if(rule && rule.type === 'compute'){
                updated[field.id] = applyComputed([field], updated)[field.id]
            }
        })
    return updated;
}