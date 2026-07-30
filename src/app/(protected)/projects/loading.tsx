import { Skeleton } from "@/components/ui/skeleton";
import { ProjectListSkeleton } from "@/components/projects/project-list-skeleton";

export default function ProjectsLoading() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-9 w-36 rounded-md" />
      </div>
      <ProjectListSkeleton />
    </div>
  );
}
