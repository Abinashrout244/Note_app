import { Bookmark, CalendarDays, Link2, ListChecks, Plus } from "lucide-react";
import CreateMenuItem from "./CreateMenuItem";

// The last item sits closest to the + button
const ACTIONS = [
  { id: "shorten", title: "Shorten URL", icon: Link2 },
  { id: "bookmark", title: "Bookmark", icon: Bookmark },
  { id: "event", title: "Event", icon: CalendarDays },
  { id: "task", title: "Task", icon: ListChecks },
  { id: "note", title: "Note", icon: Plus },
];

export default function CreateMenu({ onSelect }) {
  return (
    <div
      id="create-menu"
      aria-label="Create something new"
      className="absolute bottom-full right-0 mb-3 flex max-h-[calc(100dvh-7.5rem)] flex-col items-end gap-2 overflow-y-auto p-1"
    >
      {ACTIONS.map(({ id, ...action }, index) => (
        <CreateMenuItem
          key={id}
          {...action}
          index={index}
          total={ACTIONS.length}
          onClick={() => onSelect(id)}
        />
      ))}
    </div>
  );
}
