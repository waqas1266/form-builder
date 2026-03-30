import {DependencyGraph, Field} from "../types/schema";


export function buildDependencyGraph(
    fields: Field[]
): DependencyGraph {
    const graph: DependencyGraph = {};

    fields.forEach((field) => {
        const computeRule = field.logic?.find(
            (l) => l.type === "compute"
        );

        if (computeRule && computeRule.type === "compute") {
            const matches = computeRule.formula.match(/[a-zA-Z_]\w*/g);

            matches?.forEach((dep) => {
                if (!graph[dep]) graph[dep] = [];
                graph[dep].push(field.id);
            });
        }
    });

    return graph;
}

export function getAffectedFields(
    graph: DependencyGraph,
    changedField: string
): string[] {
    return graph[changedField] || [];
}