import { useDroppable} from "@dnd-kit/core";

export default function Canvas({children} : {children: React.ReactNode}) {
    const {setNodeRef} = useDroppable({id: 'canvas'});
    return (
        <div ref={setNodeRef} className="flex-1 p-4 min-h-[1000px] bg-gray-100">
            {children}
        </div>
    )
}