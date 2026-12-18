import Footer from "../components/footer";
import Header from "../components/header";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { MoonLoader } from "react-spinners";
import {
  Heart,
  ShoppingCart,
  Play,
  Pause,
  Download,
  ChevronLeft,
} from "lucide-react";
import usePlayer from "../hooks/usePlayer";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import callApi from "../lib/callApi";
import type { Track } from "../components/trackCard";
import { formatAmount } from "../helpers/helpers";
import useLicenseModal from "../hooks/useLicenseModal";
import CommentItem, { type Comment } from "../components/comment";
import TrackDetailsSkeleton from "../components/trackDetailsPlaceholder";
import CommentSkeleton from "../components/commentSkeleton";
import { useEffect, useState } from "react";
import { type AxiosError } from "axios";
import TrackCard from "../components/trackCard";
import TracksContainer from "../components/tracksContainer";
// import TrackCardSkeleton from "../components/trackCardSkeleton";
import { motion } from "motion/react";
import TrackCardSkeleton from "../components/trackCardSkeleton";
import useAuth from "../hooks/useAuth";
import toast from "react-hot-toast";

/* Track Details Page */
export default function TrackDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const { slug } = useParams();
  const { showLicenseModal } = useLicenseModal();
  const {
    playSong,
    isPlaying,
    isLoading: songLoading,
    currentSongId,
    stopSong,
  } = usePlayer();
  const { data: user } = useAuth();
  const [trackErrCode, setTrackErrCode] = useState<string | null>(null);
  const [commentContent, setCommentContent] = useState("");

  const queryClient = useQueryClient();

  /* Retrieve Track */
  const {
    isLoading: loadingTracks,
    data: track,
    error: trackErr,
  } = useQuery({
    queryKey: ["track", slug],
    queryFn: async () => {
      const res = await callApi<Track>({
        method: "get",
        endpoint: `/tracks/${slug}`,
        withAuth: false,
      });

      return res.data;
    },
  });

  useEffect(() => {
    interface TrackErrorResponse {
      error: {
        code: string;
      };
    }

    const err = trackErr as unknown as AxiosError<TrackErrorResponse>;
    const errCode = err?.response?.data?.error.code as string;

    const updateErrorCode = () => setTrackErrCode(errCode);
    updateErrorCode();
  }, [trackErr]);

  /* Retrieve Comments */
  const {
    isLoading: loadingComments,
    data: comments,
    // error: commentsErr,
  } = useQuery({
    queryKey: ["track", slug, "comments"],
    queryFn: async () => {
      const res = await callApi<Comment[]>({
        method: "get",
        endpoint: `/tracks/${slug}/comments`,
        withAuth: false,
      });

      return res.data;
    },
  });

  function toggleSong(songId: string) {
    if (isPlaying && currentSongId === songId) {
      stopSong();
    } else {
      playSong(songId);
    }
  }

  /* Post Comment Mutation */
  const postCommentMutation = useMutation({
    mutationFn: async (data) => {
      const res = await callApi<Comment>({
        endpoint: `/tracks/${slug}/comments`,
        method: "post",
        body: data,
      });

      return res.data!;
    },
    onSuccess: (newComment) => {
      setCommentContent("");

      toast.success("Comment posted successfully!", {
        duration: 5000,
        id: "comment-posted",
        position: "top-center",
      });

      queryClient.setQueryData<Comment[]>(
        ["track", slug, "comments"],
        (oldComments) => [
          ...(oldComments ?? []),
          {
            ...newComment,
            replies: [],
            user: { id: user.id, username: user.username, avatar: user.avatar },
          },
        ],
      );
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data.error.code;

      switch (errCode) {
        case "VALIDATION_ERROR": {
          toast.error("Please write a valid comment before posting.", {
            duration: 5000,
            id: "comment-validation-error",
            position: "top-center",
          });
          break;
        }

        case "AUTH_TOKEN_REQUIRED": {
          toast.error("You need to log in to post a comment.", {
            duration: 5000,
            id: "comment-auth-error",
            position: "top-center",
          });
          break;
        }

        default: {
          toast.error("An error occurred while posting your comment.", {
            duration: 5000,
            id: "comment-post-error",
            position: "top-center",
          });
          break;
        }
      }
    },
  });

  /* Add track to favourites */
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
    <>
      <Header />
      <main className="flex flex-col flex-nowrap min-w-full ">
        <button
          onClick={() => {
            const from = location.state?.from
              ? location.state.from.pathname + location.state.from.search
              : "/tracks";

            navigate(from);
          }}
          className="relative w-fit left-0 top-4 z-40 cursor-pointer px-5 py-2 text-lg font-bold text-white transition flex flex-row flex-nowrap items-center gap-0.5"
        >
          <ChevronLeft size={30} />
          Back
        </button>

        {loadingTracks ? (
          <TrackDetailsSkeleton />
        ) : track ? (
          <section id="track-details" className="max-w-175 mx-auto mt-10">
            <div className="grid grid-cols-1 p-8 md:grid-cols-[1fr_400px] md:p-0">
              {/* max-h-64 */}
              <div className="border border-white cover-image min-h-64 min-w-64 overflow-hidden relative flex-1">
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
                  {songLoading && currentSongId === track._id ? (
                    <MoonLoader size={35} color="#1621ff" />
                  ) : isPlaying && currentSongId === track._id ? (
                    <Pause size={50} fill="black" className="cursor-pointer" />
                  ) : (
                    <Play size={50} fill="black" className="cursor-pointer" />
                  )}
                </div>
              </div>
              <div className="flex flex-col text-white items-start max-md:px-0 max-md:pt-6 pl-7 p-4 gap-3">
                <h2 style={{ fontSize: "2rem" }}>{track.title}</h2>
                <div className="flex flex-row flex-nowrap items-center justify-between w-75">
                  <span className="whitespace-nowrap">
                    <b>Key</b>: {track.key}
                  </span>
                  <span className="whitespace-nowrap">
                    <b>BPM</b>: {track.bpm}
                  </span>
                  <span className="whitespace-nowrap">
                    <b>Genre</b>: {track.genre}
                  </span>
                </div>
                <div className="flex flex-row gap-3">
                  <p>
                    <b>Tags</b>
                  </p>
                  <div className="flex flex-row gap-2">
                    {track.tags.map((tag) => (
                      <span key={tag}>
                        <i>{tag}</i>
                      </span>
                    ))}
                  </div>
                </div>
                <p>
                  <b>Basic Price:</b> {formatAmount(track.basicPrice)}
                </p>
                <p>
                  <b>Premium Price:</b> {formatAmount(track.premiumPrice)}
                </p>
                {/*  */}
                <div className="bg-[#04254D] mt-3 flex flex-row flex-nowrap items-center justify-between p-2.5 px-4">
                  <div className="flex flex-row gap-4 items-center flex-nowrap">
                    <button
                      disabled={addToFavourites.isPending}
                      onClick={() => {
                        addToFavourites.mutate({
                          trackId: track._id,
                        });
                      }}
                      className="p-1 border border-white rounded cursor-pointer hover:bg-[#10458a] transition-colors duration-300 disabled:cursor-not-allowed"
                    >
                      <Heart size={20} />
                    </button>
                    <span
                      onClick={() => {
                        showLicenseModal(track);
                      }}
                      className="p-1 border border-white rounded cursor-pointer hover:bg-[#10458a] transition-colors duration-300"
                    >
                      <ShoppingCart size={20} />
                    </span>
                    <span className="p-1 border border-white rounded cursor-pointer hover:bg-[#10458a] transition-colors duration-300">
                      <Download size={20} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-left mt-2 md:mt-10 px-8 md:p-0">
              <h2 style={{ fontSize: "1.7rem" }} className="heading">
                About This Track
              </h2>
              <p style={{ marginTop: "2rem" }}>{track.description}</p>
            </div>
          </section>
        ) : (
          <div className="max-w-175 mx-auto mt-10">
            {trackErrCode === "TRACK_NOT_FOUND" ? (
              <h1>Track Not Found.</h1>
            ) : (
              <h1>Unable To Retrieve Track.</h1>
            )}
          </div>
        )}

        {/* Comment Section */}
        {loadingComments ? (
          <section
            id="comments"
            className="w-full max-w-238 mx-auto mt-15 max-lg:px-5"
          >
            <h2 style={{ fontSize: "1.7rem" }} className="text-left">
              Comments
            </h2>
            <div className="mt-7">
              <CommentSkeleton />
              <CommentSkeleton />
              <CommentSkeleton />
            </div>
          </section>
        ) : comments ? (
          <section
            id="comments"
            className="w-full max-w-238 mx-auto mt-15 max-lg:px-5"
          >
            <h2 style={{ fontSize: "1.7rem" }} className="text-left">
              Comments
            </h2>
            <div className="mt-7">
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <CommentItem
                    key={comment.id}
                    comment={comment}
                    trackId={slug || ""}
                  />
                ))
              ) : (
                <div className="mt-7 p-6 bg-[#6EACDA]/5">
                  <h2>
                    <i>No comment yet.</i>
                  </h2>
                </div>
              )}
            </div>
            <div className="mt-6 bg-[#6EACDA]/5 grid grid-cols-1 md:grid-cols-[1fr_120px] p-3 gap-7 md:gap-4 text-white mb-2">
              <div className="grid grid-cols-[52px_1fr] gap-4">
                <div className="size-12 md:size-13 rounded-full max-w-full overflow-hidden border border-white">
                  <img
                    className="object-cover w-full h-full"
                    src={user?.avatar || "/dp.jpeg"}
                    alt={`${user?.username || "Anonymous user"} profile.`}
                  />
                </div>
                <textarea
                  onChange={(e) => setCommentContent(e.target.value)}
                  value={commentContent}
                  placeholder="What do you think bout this track?"
                  className="h-25 md:15 w-full focus:outline-none text-white border border-white/50 p-2"
                />
              </div>
              <button
                disabled={postCommentMutation.isPending}
                onClick={() => {
                  if (!commentContent) {
                    toast.error(
                      "Please write a valid comment before posting.",
                      {
                        duration: 5000,
                        id: "comment-validation-error",
                        position: "top-center",
                      },
                    );

                    return;
                  }

                  const body: any = {
                    content: commentContent,
                  };

                  postCommentMutation.mutate(body);
                }}
                className="bg-[#042e61]/70 p-2 cursor-pointer transition-all ease-in rounded hover:bg-[#042e61] h-12.5 disabled:cursor-not-allowed border border-white/50"
              >
                {postCommentMutation.isPending ? "Posting" : "Post"}
              </button>
            </div>
          </section>
        ) : (
          ""
        )}

        {/* Related Track Section */}
        {trackErr ? (
          ""
        ) : (
          <section
            id="related-track"
            className="w-full mt-25 mx-auto px-5 md:px-7 text-white"
          >
            <h2
              id="related-track-heading"
              style={{ fontSize: "1.7rem", marginInline: "auto" }}
              className="text-left max-w-238"
            >
              Related Tracks
            </h2>
            {loadingTracks ? (
              <TracksContainer>
                {Array.from({ length: 4 }).map((_, index) => (
                  <TrackCardSkeleton key={index} />
                ))}
              </TracksContainer>
            ) : track && track.relatedTrack.length > 0 ? (
              <TracksContainer>
                {track.relatedTrack.map((track: Track) => (
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 30 },
                      visible: { opacity: 1, y: 0 },
                      exit: { opacity: 0, y: -30 },
                    }}
                    key={track._id}
                  >
                    <TrackCard key={track._id} track={track} />
                  </motion.div>
                ))}
              </TracksContainer>
            ) : (
              <h3 style={{ marginTop: "1rem" }}>No Related Tracks.</h3>
            )}
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
