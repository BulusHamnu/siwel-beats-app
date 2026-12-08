/* Skeleton for comment card */
export default function CommentSkeleton() {
  return (
    <div className="animate-pulse bg-[#6EACDA]/5 grid grid-cols-[50px_1fr] p-3 gap-4 mb-2">
      {/* Profile Picture */}
      <div className="w-11 h-11 bg-slate-700 rounded-full" />

      <div className="flex flex-col">
        {/* Username */}
        <div className="h-3 w-28 bg-slate-700 rounded" />

        {/* Comment Content */}
        <div className="h-4 w-3/4 bg-slate-700 rounded mt-3" />

        {/* Comment Actions */}
        <div className="mt-3 flex flex-row gap-4 items-center">
          <div className="h-5 w-10 bg-slate-700 rounded" />
          <div className="h-4 w-12 bg-slate-700 rounded" />
        </div>

        {/* Replies */}
        <div className="h-3 w-16 bg-slate-700 rounded mt-3" />
      </div>
    </div>
  );
}
