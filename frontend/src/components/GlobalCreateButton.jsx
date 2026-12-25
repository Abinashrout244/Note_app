import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import CreateMenu from "./CreateMenu";

const DESTINATIONS = {
  note: "/note?create=note",
  task: "/todos?create=task",
  event: "/calendar?create=event",
  bookmark: "/bookmarks?create=bookmark",
  shorten: "/shortener?create=shorten",
};

export default function GlobalCreateButton() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const chooseAction = (action) => {
    setOpen(false);
    navigate(DESTINATIONS[action]);
  };

  return (
    <div
      ref={rootRef}
      className="fixed bottom-6 right-6 z-40 sm:bottom-8 sm:right-8"
    >
      <AnimatePresence>
        {open && (
          <motion.div key="menu" exit={{ opacity: 0 }}>
            <CreateMenu onSelect={chooseAction} />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? "Close create menu" : "Create"}
        aria-expanded={open}
        aria-controls="create-menu"
        onClick={() => setOpen((value) => !value)}
        className="ml-auto grid h-14 w-14 place-items-center rounded-full bg-[#6750A4] text-white shadow-lg shadow-[#381E72]/30 transition hover:bg-[#7560B5] active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D0BCFF]"
      >
        <Plus
          size={26}
          className={`transition-transform duration-200 ${open ? "rotate-45" : ""}`}
        />
      </button>
    </div>
  );
}
