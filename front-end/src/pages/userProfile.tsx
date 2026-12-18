import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import Header from "../components/header";
import Footer from "../components/footer";
import { useQuery } from "@tanstack/react-query";
import callApi from "../lib/callApi";
import TrackCardSkeleton from "../components/trackCardSkeleton";
import TracksContainer from "../components/tracksContainer";
import type { Track } from "../components/trackCard";
import TrackCard from "../components/trackCard";
import { motion } from "motion/react";

interface User {
  id: string;
  username: string;
  isVerified: true;
  email: string;
  avatar: string;
  firstName: string;
  lastName: string;
  gender: string;
  bio: string;
}

/* Skeleton for user profile */
export function UserProfileSkeleton() {
  return (
    <section
      id="user-profile-skeleton"
      className="animate-pulse mt-8 md:mt-20 grid grid-cols-1 justify-self-start gap-15 md:grid-cols-[1fr_3fr_1fr] items-center p-5 w-full"
    >
      {/* Avatar */}
      <div className="justify-self-start md:justify-self-center size-30 rounded-full bg-slate-700" />

      {/* Details */}
      <div className="justify-self-start w-full flex flex-col md:flex-row gap-10 md:gap-15">
        <div className="flex flex-col gap-4 w-full max-w-57">
          <div className="grid grid-cols-[1fr_2fr] gap-4 items-center">
            <div className="h-7 w-20 bg-slate-700 rounded" />
            <div className="h-10.5 bg-slate-700 rounded" />
          </div>

          <div className="grid grid-cols-[1fr_2fr] gap-4 items-center">
            <div className="h-7 w-20 bg-slate-700 rounded" />
            <div className="h-10.5 bg-slate-700 rounded" />
          </div>
        </div>

        <div className="flex flex-row flex-nowrap gap-5 items-center w-full">
          <div className="h-7 w-20 bg-slate-700 rounded md:self-start md:mt-3" />
          <div className="h-10.5 md:h-full w-full bg-slate-700 rounded" />
        </div>
      </div>
    </section>
  );
}

/* A User Profile Page */
export default function UserProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const { slug: userId } = useParams();

  const from = location.state?.from
    ? location.state.from.pathname + location.state.from.search
    : "/";

  if (!userId) {
    navigate(from);
  }

  const {
    isLoading,
    data: user,
    error,
  } = useQuery({
    queryKey: ["users", userId],
    queryFn: async () => {
      const res = await callApi<User>({
        method: "get",
        endpoint: `/users/${userId}`,
        withAuth: false,
      });

      return res.data;
    },
  });

  const {
    isLoading: loadingTrack,
    data: tracks,
    error: trackErr,
  } = useQuery({
    queryKey: ["users", userId, "favourites"],
    queryFn: async () => {
      const res = await callApi<Track[]>({
        method: "get",
        endpoint: `/users/${userId}/favourites`,
        withAuth: false,
      });

      return res.data;
    },
  });

  return (
    <>
      <Header />
      <main className="mx-4 md:mx-10 mb-5 text-white">
        <button
          onClick={() => navigate(from)}
          className="relative w-fit left-0 top-4 z-40 cursor-pointer px-5 py-2 text-lg font-bold text-white transition flex flex-row flex-nowrap items-center gap-0.5"
        >
          <ChevronLeft size={30} />
          Back
        </button>

        {error ? (
          <section className="text-left p-5 mt-5 h-full">
            <h3 style={{ marginLeft: "23px" }} className="p-5">
              Unable to load User Favourite tracks.
            </h3>
          </section>
        ) : isLoading ? (
          <UserProfileSkeleton />
        ) : (
          <section
            id="user-profile"
            className="mt-8 md:mt-20 grid grid-cols-1 justify-self-start gap-15 md:grid-cols-[1fr_4fr] lg:grid-cols-[1fr_4fr] items-center p-5 w-full"
          >
            {/* Avatar */}
            <div
              className={`justify-self-start md:justify-self-center size-30 rounded-full max-w-full overflow-hidden border border-white `}
            >
              <img
                className="object-cover w-full h-full"
                src={user?.avatar || "/dp.jpeg"}
                alt={`${user?.username || "Anonymous user"} profile.`}
              />
            </div>

            {/* Details */}
            <div className="justify-self-start w-full flex flex-col md:flex-row gap-10 md:gap-15">
              <div className="flex flex-col gap-4 w-full max-w-57">
                <div className="grid grid-cols-[1fr_2fr] gap-2 items-center">
                  <span className="flex-1 justify-self-start">
                    <b>Name</b>
                  </span>
                  <span className="flex-1 text-nowrap text-sm border border-white rounded py-2.5 px-3">
                    {user?.firstName + " " + user?.lastName}
                  </span>
                </div>
                <div className="grid grid-cols-[1fr_2fr] gap-2 items-center">
                  <span className="flex-1 justify-self-start">
                    <b>Gender</b>
                  </span>
                  <span className="flex-1 text-nowrap text-sm border border-white rounded py-2.5 px-3">
                    {user?.gender}
                  </span>
                </div>
              </div>
              {/*  */}
              <div className="flex flex-row flex-nowrap gap-5 items-center w-full">
                <span className="md:self-start md:mt-3">
                  <b>Bio</b>
                </span>
                <p className="text-nowrap text-left h-full border border-white rounded py-2.5 px-3 w-full">
                  {user?.bio}
                </p>
              </div>
            </div>
          </section>
        )}

        <section className="mt-20 md:mt-30 text-left">
          <h2 style={{ marginLeft: "23px" }}>User's Favourites</h2>
          {trackErr ? (
            <section className="text-left p-5 mt-5 h-full">
              <h3 style={{ marginLeft: "23px" }} className="p-5">
                Unable to load User Favourite tracks.
              </h3>
            </section>
          ) : loadingTrack ? (
            <TracksContainer>
              {Array.from({ length: 4 }).map((_, index) => (
                <TrackCardSkeleton key={index} />
              ))}
            </TracksContainer>
          ) : tracks && tracks.length > 0 ? (
            <>
              <TracksContainer>
                {tracks.slice(0, 4).map((track) => (
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 30 },
                      visible: { opacity: 1, y: 0 },
                      exit: { opacity: 0, y: -30 },
                    }}
                    key={track.id}
                  >
                    <TrackCard
                      key={track.id}
                      track={{ ...track, _id: track.id! }}
                    />
                  </motion.div>
                ))}
              </TracksContainer>
            </>
          ) : (
            <section className="text-left p-5 mt-5 h-full">
              <h3 style={{ marginLeft: "23px" }}>
                No Favourite Tracks Available.
              </h3>
            </section>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
