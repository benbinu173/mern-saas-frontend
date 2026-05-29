import { useDroppable } from "@dnd-kit/core";

function Column({ id, title, children }) {

  const { setNodeRef } = useDroppable({
    id
  });

  return (

    <div
      ref={setNodeRef}
      className="bg-white p-4 rounded shadow min-h-[300px]"
    >

      <h2 className="font-bold mb-3">{title}</h2>

      {children}

    </div>

  );
}

export default Column;