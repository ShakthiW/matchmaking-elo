import { NotificationsSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="space-y-2">
        <div className="skeleton-box h-7 w-40 rounded-xl" />
        <div className="skeleton-box h-3.5 w-72 max-w-full rounded" />
      </div>
      <NotificationsSkeleton />
    </div>
  );
}

