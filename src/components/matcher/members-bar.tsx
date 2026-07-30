"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RoomMember } from "@/types/database.types";

export function MembersBar({
  members,
  onlineIds,
  userId,
  className,
}: {
  members: RoomMember[];
  onlineIds: Set<string>;
  userId: string | null;
  className?: string;
}) {
  const sorted = [...members].sort((a, b) =>
    a.joined_at.localeCompare(b.joined_at),
  );

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <AnimatePresence initial={false}>
        {sorted.map((m) => {
          const online = onlineIds.has(m.user_id);
          const isMe = m.user_id === userId;
          return (
            <motion.div
              key={m.id}
              layout
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="group relative"
              title={`${m.nickname}${isMe ? " (vos)" : ""}`}
            >
              <div
                className={cn(
                  "flex size-11 items-center justify-center rounded-full bg-white/10 text-xl ring-2 transition-all",
                  isMe ? "ring-primary" : "ring-white/15",
                  !online && "opacity-40 grayscale",
                )}
              >
                {m.emoji}
              </div>
              {m.is_host && (
                <Crown className="absolute -right-1 -top-1 size-4 fill-amber-400 text-amber-400 drop-shadow" />
              )}
              {online && (
                <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[#0c0c14] bg-emerald-400" />
              )}
              <span className="pointer-events-none absolute left-1/2 top-full z-10 mt-1 -translate-x-1/2 whitespace-nowrap rounded bg-black/80 px-2 py-0.5 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
                {m.nickname}
                {isMe ? " (vos)" : ""}
              </span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
