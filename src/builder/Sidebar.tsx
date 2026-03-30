import { FIELD_TYPES } from "../constants/fieldTypes";
import { DraggableItem } from "./DraggableItem";

type SidebarProps = {
  availableFields?: Array<{ type: string; label: string }>;
};

export function Sidebar({ availableFields }: SidebarProps = {}) {
  const fields = availableFields || FIELD_TYPES;

  return (
    <div className="w-1/4 p-4 border-r">
      <h3 className="font-bold mb-2">Fields</h3>

      {fields.map((f) => (
        <DraggableItem key={f.type} {...f} />
      ))}
    </div>
  );
}