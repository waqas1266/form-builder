import { Field } from "../types/schema";
import { Star } from "lucide-react";

type Props = {
    field: Field;
    register: any;
    value: any;
    setValue: (v: any) => void;
    values: Record<string, any>;
};

export default function FieldRenderer({
                                          field,
                                          register,
                                          value,
                                          setValue
                                      }: Props) {
    switch (field.type) {
        case "text":
            return (
                <div className="mb-3">
                    <label className="block mb-1">
                        {field.label}
                    </label>
                    <input
                        {...register(field.id)}
                        className="border px-2 py-1 w-full"
                    />
                    {field.helpText && <p className="text-xs text-gray-500 mt-1">{field.helpText}</p>}
                </div>
            );

        case "number":
            return (
                <div className="mb-3">
                    <label className="block mb-1">
                        {field.label}
                    </label>
                    <input
                        type="number"
                        value={value || ""}
                        onChange={(e) =>
                            setValue(Number(e.target.value))
                        }
                        className="border px-2 py-1 w-full"
                    />
                    {field.helpText && <p className="text-xs text-gray-500 mt-1">{field.helpText}</p>}
                </div>
            );

        case "signature": {
            const showDate = field.showDate !== false;
            const name = value?.name || "";
            const date = value?.date || "";
            return (
                <div className="mb-3">
                    <div className="flex items-end gap-4">
                        <div className="flex-1">
                            <label className="block text-xs text-gray-600 mb-1">{field.label || 'Signature'}</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setValue({ ...value, name: e.target.value })}
                                className="border-b border-gray-400 w-full h-8 outline-none"
                                placeholder={field.placeholder || ''}
                            />
                        </div>
                        {showDate && (
                            <div className="w-48">
                                <label className="block text-xs text-gray-600 mb-1">{field.dateLabel || 'Date'}</label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setValue({ ...value, date: e.target.value })}
                                    className="border px-2 py-1 w-full"
                                />
                            </div>
                        )}
                    </div>
                    {field.helpText && <p className="text-xs text-gray-500 mt-1">{field.helpText}</p>}
                </div>
            );
        }

        case "ratingGroup": {
            const stars = Math.min(10, Math.max(3, field.stars || 5));
            const criteria: string[] = field.criteria && field.criteria.length ? field.criteria : ["Criterion 1", "Criterion 2"]; 
            const ratings: Record<string, number> = value || {};

            const setRating = (crit: string, n: number) => {
                const next = { ...(ratings || {}) };
                next[crit] = n;
                setValue(next);
            };

            return (
                <div className="mb-3">
                    <label className="block font-medium mb-2">{field.label || 'Ratings'}</label>
                    <div className="space-y-3">
                        {criteria.map((crit) => {
                            const current = ratings?.[crit] || 0;
                            return (
                                <div key={crit} className="flex items-center justify-between gap-3">
                                    <div className="text-sm text-gray-700 flex-1">{crit}</div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-gray-500 whitespace-nowrap">{field.lowLabel || 'Poor'}</span>
                                        <div className="flex items-center" role="radiogroup" aria-label={`${crit} rating`}>
                                            {Array.from({ length: stars }, (_, idx) => {
                                                const n = idx + 1;
                                                const active = n <= current;
                                                return (
                                                    <button
                                                        key={n}
                                                        type="button"
                                                        onClick={() => setRating(crit, n)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'ArrowRight') setRating(crit, Math.min(stars, current + 1));
                                                            if (e.key === 'ArrowLeft') setRating(crit, Math.max(0, current - 1));
                                                        }}
                                                        className="p-0.5"
                                                        aria-checked={active}
                                                        role="radio"
                                                        aria-label={`${n} star${n>1?'s':''}`}
                                                    >
                                                        <Star className={`w-5 h-5 ${active ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <span className="text-xs text-gray-500 whitespace-nowrap">{field.highLabel || 'Excellent'}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    {field.helpText && <p className="text-xs text-gray-500 mt-2">{field.helpText}</p>}
                </div>
            );
        }

        case "paragraph":
            return (
                <div className="mb-3">
                    <p className="text-sm">{field.label}</p>
                    {field.helpText && <p className="text-xs text-gray-500 mt-1">{field.helpText}</p>}
                </div>
            );

        case "attachment":
            return (
                <div className="mb-3">
                    <label className="block mb-1">
                        {field.label}
                    </label>
                    <p className="text-sm">
                        {field.beforeText || ''}
                        <input
                            {...register(field.id)}
                            className="border-b border-gray-400 inline-block mx-1 min-w-32"
                            placeholder="___________________"
                        />
                        {field.afterText || ''}
                    </p>
                    {field.helpText && <p className="text-xs text-gray-500 mt-1">{field.helpText}</p>}
                </div>
            );

        case "pageBreak":
            return (
                <div className="my-4 border-t-2 border-gray-300"></div>
            );

        default:
            return null;
    }
}