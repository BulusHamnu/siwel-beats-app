/* Skeleton for track details */
export default function TrackDetailsSkeleton() {
  return (
    <section
      id="track-details-skeleton"
      className="animate-pulse max-w-175 mx-auto mt-10"
    >
      <div className="grid grid-cols-1 p-8 md:grid-cols-[1fr_400px] md:p-0">
        {/* Cover image */}
        <div className="min-h-64 aspect-square bg-slate-700 border border-blue-300" />

        <div className="flex flex-col items-start max-md:px-0 max-md:pt-6 pl-7 p-4 gap-3">
          {/* Title */}
          <div className="h-8 w-2/3 bg-slate-700 rounded" />

          {/* Key, BPM and Genre */}
          <div className="flex flex-row flex-nowrap items-center justify-between w-75">
            <div className="h-5 w-20 bg-slate-700 rounded" />
            <div className="h-5 w-20 bg-slate-700 rounded" />
            <div className="h-5 w-20 bg-slate-700 rounded" />
          </div>

          {/* Tags */}
          <div className="flex flex-row gap-3 items-center">
            <div className="h-5 w-10 bg-slate-700 rounded" />
            <div className="flex flex-row gap-2">
              <div className="h-5 w-14 bg-slate-700 rounded" />
              <div className="h-5 w-16 bg-slate-700 rounded" />
              <div className="h-5 w-14 bg-slate-700 rounded" />
            </div>
          </div>

          {/* Prices */}
          <div className="h-5 w-40 bg-slate-700 rounded" />
          <div className="h-5 w-44 bg-slate-700 rounded" />

          {/* Action buttons */}
          <div className="mt-3 h-12.5 w-38.5 bg-slate-700" />
        </div>
      </div>

      {/* About this track */}
      <div className="text-left mt-2 md:mt-10 px-8 md:p-0">
        <div className="h-7 w-48 bg-slate-700 rounded" />

        <div className="mt-8 flex flex-col gap-2">
          <div className="h-4 w-full bg-slate-700 rounded" />
          <div className="h-4 w-full bg-slate-700 rounded" />
          <div className="h-4 w-2/3 bg-slate-700 rounded" />
        </div>
      </div>
    </section>
  );
}
