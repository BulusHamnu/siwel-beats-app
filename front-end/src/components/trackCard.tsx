import { Heart, ShoppingCart, Play, Pause } from "lucide-react";
import { formatAmount } from "../helpers/helpers";
import usePlayer from "../hooks/usePlayer";
import useLicenseModal from "../hooks/useLicenseModal";
import { MoonLoader } from "react-spinners";
import { useNavigate, useLocation } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import callApi from "../lib/callApi";
import toast from "react-hot-toast";

export interface Track {
  id?: string;
  _id: string;
  coverImageUrl: string;
  coverImagePath: string;
  title: string;
  description: string;
  type: string;
  key: string;
  status: "draft" | "published" | "unpublished";
  bpm: number;
  tags: string[];
  basicPrice: number;
  premiumPrice: number;
  genre: string;
  relatedTrack: Track[];
  createdAt: Date;
  updatedAt: Date;
}

/* Track card */
function TrackCard({ track }: { track: Track }) {
  const { playSong, isPlaying, isLoading, currentSongId, stopSong } =
    usePlayer();
  const { showLicenseModal } = useLicenseModal();
  const navigate = useNavigate();
  const location = useLocation();

  function toggleSong(songId: string) {
    if (isPlaying && currentSongId === songId) {
      stopSong();
    } else {
      playSong(songId);
    }
  }

  const queryClient = useQueryClient();

  const addToFavourites = useMutation({
    mutationFn: async (body: any) => {
      const res = await callApi<null>({
        endpoint: "/users/me/favourites",
        method: "post",
        body,
      });

      return res.data;
    },
    onSuccess: () => {
      toast.success("You added this track to your favourites.", {
        duration: 5000,
        id: "track-liked",
        position: "top-center",
      });

      queryClient.invalidateQueries({
        queryKey: ["favourites"],
      });
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data.error.code;

      switch (errCode) {
        case "FAVOURITE_ALREADY_EXISTS": {
          toast.error("This track is already in your favourites.", {
            duration: 5000,
            id: "track-already-favourites",
            position: "top-center",
          });
          break;
        }

        case "TRACK_NOT_FOUND": {
          toast.error("Track not found. It may have been removed.", {
            duration: 5000,
            id: "track-not-found",
            position: "top-center",
          });
          break;
        }

        case "AUTH_TOKEN_REQUIRED": {
          toast.error("Please log in to add tracks to your favourites.", {
            duration: 5000,
            id: "auth-token-required",
            position: "top-center",
          });
          break;
        }

        default: {
          toast.error("Something went wrong. Please try again later.", {
            duration: 5000,
            id: "track-favourite-error",
            position: "top-center",
          });
          break;
        }
      }
    },
  });

  return (
    <div
      onClick={() =>
        navigate(`/tracks/${track._id}`, {
          state: { from: location },
        })
      }
      className="border border-white max-w-100 w-full p-2 bg-[#4278B9] cursor-pointer rounded-lg min-h-full flex flex-col flex-nowrap place-self-center"
    >
      <div className="cover-image min-h-64 max-h-64 overflow-hidden relative flex-1">
        <img
          className="w-full h-full object-cover"
          src={track.coverImageUrl}
          alt={`${track.title} track cover`}
        />
        <div
          onClick={(e) => {
            e.stopPropagation();
            toggleSong(track._id);
          }}
          className="grid place-items-center absolute top-0 left-0 right-0 bottom-0 p-2 bg-[rgba(255,255,255,0.4)] rounded-full h-fit w-fit m-auto"
        >
          {isLoading && currentSongId === track._id ? (
            <MoonLoader size={35} color="#1621ff" />
          ) : isPlaying && currentSongId === track._id ? (
            <Pause size={50} fill="black" className="cursor-pointer" />
          ) : (
            <Play size={50} fill="black" className="cursor-pointer" />
          )}
        </div>
      </div>
      <div className="text-left p-4 flex flex-col flex-nowrap flex-1 space-y-4">
        <p className="text-lg md:text-xl truncate w-full">{track.title}</p>
        <div className="meta-data flex flex-row flex-nowrap gap-3 mt-2">
          <p>Key: {track.key}</p>
          <p>BPM: {track.bpm}</p>
        </div>
        <div className="tags flex flex-row flex-wrap items-center gap-1">
          <p>Tags:</p>
          {track.tags && track.tags.length > 0
            ? track.tags.map((tag, index) => (
                <span className="text-gray-700 font-semibold" key={index}>
                  #{tag}
                </span>
              ))
            : ""}
        </div>
        <div className="bg-[#04254D] mt-auto flex flex-row flex-nowrap items-center justify-between p-2.5 px-4">
          <p className="text-lg">
            Price <span>{formatAmount(track.basicPrice)}</span>
          </p>
          <div className="flex flex-row gap-4 items-center flex-nowrap">
            <button
              disabled={addToFavourites.isPending}
              onClick={(e) => {
                e.stopPropagation();

                addToFavourites.mutate({
                  trackId: track._id,
                });
              }}
              className="p-1 border border-white rounded cursor-pointer hover:bg-[#10458a] transition-colors duration-300 disabled:cursor-not-allowed"
            >
              <Heart size={22} />
            </button>
            <span
              onClick={(e) => {
                e.stopPropagation();
                showLicenseModal(track);
              }}
              className="p-1 border border-white rounded cursor-pointer hover:bg-[#10458a] transition-colors duration-300"
            >
              <ShoppingCart size={22} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TrackCard;
