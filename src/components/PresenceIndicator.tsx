import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import usePresence from "@convex-dev/presence/react";
import FacePile from "@convex-dev/presence/facepile";

interface PresenceIndicatorProps {
  roomId: string;
  userId: string;
}

export function PresenceIndicator({ roomId, userId }: PresenceIndicatorProps) {
  const presenceState = usePresence(api.presence, roomId, userId);
  
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-gray-500">
        {presenceState && presenceState.length > 0 && (
          `${presenceState.length} user${presenceState.length === 1 ? '' : 's'} online`
        )}
      </span>
      <FacePile presenceState={presenceState ?? []} />
    </div>
  );
}
