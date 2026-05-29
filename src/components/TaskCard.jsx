import { useDraggable } from "@dnd-kit/core";

function TaskCard({ task }) {

  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task._id
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`
      }
    : undefined;

  return (
  <div
ref={setNodeRef}
{...listeners}
{...attributes}
style={style}
className="p-3 mb-2 bg-gray-100 rounded cursor-grab"
>

<p className="font-semibold">{task.title}</p>

{task.assignedTo && (
<p className="text-sm text-gray-500">
Assigned: {task.assignedTo.name}
</p>
)}

</div>
  );
}

export default TaskCard;