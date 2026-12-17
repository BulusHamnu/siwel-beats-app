import { useQuery } from "@tanstack/react-query";
import TracksContainer from "../components/tracksContainer";
import callApi from "../lib/callApi";
import type { Track } from "../components/trackCard";
import TrackCardSkeleton from "../components/trackCardSkeleton";
import { motion } from "motion/react";
import TrackCard from "../components/trackCard";

/* Favourites Page */
export default function Favourites() {
  const {
    isLoading,
    data: favourites,
    error,
  } = useQuery({
    queryKey: ["favourites"],
    queryFn: async () => {
      const res = await callApi<Track[]>({
        method: "get",
        endpoint: `/users/me/favourites`,
      });

      return res.data;
    },
  });

  return (
    <main className="mx-4 md:mx-10 mb-5 text-white">
      <h1 className="page-label text-left">Favourites</h1>
      <section className="p-5 text-white">
        {error ? (
          <p className="p-5">Unable To Load Favourite Tracks.</p>
        ) : isLoading ? (
          <TracksContainer>
            {Array.from({ length: 4 }).map((_, index) => (
              <TrackCardSkeleton key={index} />
            ))}
          </TracksContainer>
        ) : favourites && favourites.length > 0 ? (
          <>
            <TracksContainer>
              {favourites.map((track: Track) => (
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 30 },
                    visible: { opacity: 1, y: 0 },
                    exit: { opacity: 0, y: -30 },
                  }}
                  key={track._id || track.id}
                >
                  <TrackCard
                    key={track._id || track.id}
                    track={{ ...track, _id: track._id || track.id! }}
                  />
                </motion.div>
              ))}
            </TracksContainer>
          </>
        ) : (
          <div className="p-20">
            <h2>You Haven’t Liked Any Tracks Yet.</h2>
          </div>
        )}
      </section>
    </main>
  );
}
