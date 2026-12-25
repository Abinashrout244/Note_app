import { motion } from "framer-motion";

export default function CreateMenuItem({
  icon: Icon,
  title,
  onClick,
  index,
  total,
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 16, scale: 0.8 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
          delay: (total - 1 - index) * 0.035,
          type: "spring",
          stiffness: 420,
          damping: 28,
        },
      }}
      exit={{ opacity: 0, y: 8, scale: 0.85, transition: { duration: 0.12 } }}
      className="flex h-14 origin-right items-center gap-3 whitespace-nowrap rounded-full bg-[#EADDFF] pl-5 pr-6 text-base font-medium text-[#381E72] shadow-md shadow-[#381E72]/10 transition-colors hover:bg-[#DDCBFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6750A4]"
    >
      <Icon size={22} strokeWidth={2} />
      {title}
    </motion.button>
  );
}
