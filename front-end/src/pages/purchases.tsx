import { useNavigate, useLocation } from "react-router-dom";
import type { Track } from "../components/trackCard";
import usePlayer from "../hooks/usePlayer";
import { MoonLoader } from "react-spinners";
import { Pause, Play, Download } from "lucide-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import callApi from "../lib/callApi";
import { motion } from "motion/react";
import TracksContainer from "../components/tracksContainer";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PaginationCard from "../components/paginationCard";

export interface PurchaseItem {
  track: Track;
  type: "basic" | "premium";
  orderId: string;
  amount: number;
}

/* Skeleton for purchase card */
export function PurchaseCardSkeleton() {
  return (
    <div className="animate-pulse border border-white max-w-100 w-full p-2 bg-[#4278B9] rounded-lg min-h-full flex flex-col flex-nowrap place-self-center">
      <div className="h-64 bg-slate-600 rounded" />

      <div className="p-4 flex flex-col flex-nowrap flex-1 space-y-4">
        <div className="h-6 w-2/3 bg-slate-600 rounded" />
      </div>

      <div className="mt-auto flex flex-row flex-nowrap items-center justify-between gap-3 p-2.5 px-4">
        <div className="h-12 w-full bg-slate-600" />
        <div className="h-12 w-full bg-slate-600" />
      </div>
    </div>
  );
}

/* Purchase Card */
function Purchase({
  purchase,
  setDownloadDetails,
  setShowFileTypeSelector,
}: {
  purchase: PurchaseItem;
  setDownloadDetails: ({
    trackId,
    license,
  }: {
    trackId: string;
    license: "basic" | "premium";
  }) => void;
  setShowFileTypeSelector: (value: boolean) => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const { playSong, isPlaying, isLoading, currentSongId, stopSong } =
    usePlayer();

  function toggleSong(songId: string) {
    if (isPlaying && currentSongId === songId) {
      stopSong();
    } else {
      playSong(songId);
    }
  }

  return (
    <div className="border border-white max-w-100 w-full p-2 bg-[#4278B9] cursor-pointer rounded-lg min-h-full flex flex-col flex-nowrap place-self-center">
      {/* Cover art */}
      <div className="cover-image min-h-64 max-h-64 overflow-hidden relative flex-1">
        <img
          className="w-full h-full object-cover"
          src={purchase.track.coverImageUrl}
          alt={`${purchase.track.title} track cover`}
        />
        <div
          onClick={() => {
            toggleSong(purchase.track.id!);
          }}
          className="grid place-items-center absolute top-0 left-0 right-0 bottom-0 p-2 bg-[rgba(255,255,255,0.4)] rounded-full h-fit w-fit m-auto"
        >
          {isLoading && currentSongId === purchase.track.id ? (
            <MoonLoader size={35} color="#1621ff" />
          ) : isPlaying && currentSongId === purchase.track.id ? (
            <Pause size={50} fill="black" className="cursor-pointer" />
          ) : (
            <Play size={50} fill="black" className="cursor-pointer" />
          )}
        </div>
      </div>

      <div className="text-left p-4 flex flex-col flex-nowrap flex-1 space-y-4">
        <p className="text-lg md:text-xl truncate w-full">
          {purchase.track.title}
        </p>
      </div>

      <div className="mt-auto flex flex-row flex-nowrap items-center justify-between gap-3 p-2.5 px-4">
        <button
          onClick={() => {
            setDownloadDetails({
              trackId: purchase.track.id!,
              license: purchase.type,
            });
            setShowFileTypeSelector(true);
          }}
          className="bg-[#04254D] p-3 w-full cursor-pointer disabled:cursor-not-allowed flex flex-row flex-nowrap gap-2 items-center"
        >
          Download <Download size={20} />
        </button>
        <button
          className="bg-[#04254D] p-3 w-full cursor-pointer disabled:cursor-not-allowed"
          onClick={() =>
            navigate(`/tracks/${purchase.track.id}`, {
              state: { from: location },
            })
          }
        >
          ViewTrack
        </button>
      </div>
    </div>
  );
}

/* Purchases Page */
export default function Purchases() {
  const [showFileTypeSelector, setShowFileTypeSelector] = useState(false);
  const [downloadDetails, setDownloadDetails] = useState<{
    trackId: string;
    license: "basic" | "premium";
  } | null>(null);
  const [downloadFileType, setDownloadFileType] = useState<string | null>(null);

  const [page, setPage] = useState(1);

  const {
    isLoading,
    data: res,
    error,
  } = useQuery({
    queryKey: ["purchases"],
    queryFn: async () => {
      const res = await callApi<PurchaseItem[]>({
        method: "get",
        endpoint: `/users/me/purchases?page=${page}&limit=10`, //&type=basic
      });

      return res;
    },
    placeholderData: keepPreviousData,
  });

  /* Pagination */

  const purchases = res?.data || [];
  const totalPages = res?.pagination?.totalPage || 1;

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [page]);

  const [downloadingTrack, setDownloadingTrack] = useState(false);

  async function downloadTrack(fileType: "audio" | "license") {
    if (!downloadDetails) {
      toast.error("Could not start the download. Please try again.", {
        duration: 5000,
        id: "download-initiation-failed",
        position: "top-center",
      });
      return;
    }

    setDownloadingTrack(true);

    try {
      const res = await callApi<{ url: string }>({
        method: "get",
        endpoint: `/tracks/${downloadDetails.trackId}/download-file?type=${fileType}&license=${downloadDetails.license}`,
      });

      if (!res.data?.url) {
        toast.error("Could not get your download link. Please try again.", {
          duration: 5000,
          id: "download-url-missing",
          position: "top-center",
        });
        return;
      }

      window.location.href = res.data.url;

      toast.success("Your download has started!", {
        duration: 5000,
        id: "download-started",
        position: "top-center",
      });
    } catch (error: any) {
      const errCode: string = error?.response?.data.error.code;

      switch (errCode) {
        case "PURCHASE_NOT_FOUND": {
          toast.error(
            "Purchase record not found. You may not have purchased this track.",
            {
              duration: 5000,
              id: "purchase-not-found",
              position: "top-center",
            },
          );
          break;
        }

        default: {
          toast.error("Something went wrong. Please try again.", {
            duration: 3000,
            id: "file-download-error",
            position: "top-center",
          });
        }
      }
    } finally {
      setDownloadingTrack(false);
      setShowFileTypeSelector(false);
      setDownloadDetails(null);
    }
  }

  return (
    <main className="mx-4 md:mx-10 mb-5 text-white relative">
      {showFileTypeSelector && (
        <>
          <div
            onClick={() => {
              setShowFileTypeSelector(false);
              setDownloadDetails(null);
            }}
            className="fixed inset-0 bg-[rgba(0,0,0,0.5)] z-49"
          ></div>
          {/*  File Selector Modal */}
          <div
            id="file-type-selector"
            className="bg-[#04254D] w-[90%] max-w-62.5 p-5 fixed top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 border border-white rounded"
          >
            <button
              onClick={() => {
                setShowFileTypeSelector(false);
                setDownloadDetails(null);
              }}
              className="absolute top-2 right-2 text-xl leading-none cursor-pointer"
            >
              ✕
            </button>
            <h3>Download File Track</h3>
            <div className="flex flex-col flex-nowrap gap-2 mt-5">
              <button
                disabled={downloadingTrack}
                onClick={() => {
                  setDownloadFileType("audio");
                  downloadTrack("audio");
                }}
                className="bg-[#2E6D9B] w-full p-3 rounded cursor-pointer"
              >
                {downloadingTrack && downloadFileType === "audio"
                  ? "Loading"
                  : "Audio"}
              </button>
              <button
                disabled={downloadingTrack}
                onClick={() => {
                  setDownloadFileType("license");
                  downloadTrack("license");
                }}
                className="bg-[#2E6D9B] w-full p-3 rounded cursor-pointer"
              >
                {downloadingTrack && downloadFileType === "license"
                  ? "Loading"
                  : "License"}
              </button>
            </div>
          </div>
        </>
      )}

      <h1 className="page-label text-left">Purchases</h1>

      <section className="p-5 text-white">
        {error ? (
          <p className="p-5">Unable To Load Your Purchased Tracks.</p>
        ) : isLoading ? (
          <TracksContainer>
            {Array.from({ length: 4 }).map((_, index) => (
              <PurchaseCardSkeleton key={index} />
            ))}
          </TracksContainer>
        ) : res && res.data && res.data.length > 0 ? (
          <>
            <TracksContainer>
              {res.data.map((purchase: PurchaseItem) => (
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 30 },
                    visible: { opacity: 1, y: 0 },
                    exit: { opacity: 0, y: -30 },
                  }}
                  key={purchase.track.id}
                >
                  <Purchase
                    key={purchase.track.id}
                    purchase={purchase}
                    setShowFileTypeSelector={setShowFileTypeSelector}
                    setDownloadDetails={setDownloadDetails}
                  />
                </motion.div>
              ))}
            </TracksContainer>
          </>
        ) : (
          <div className="p-20">
            <h2>You Haven’t Purchased Any Tracks Yet.</h2>
          </div>
        )}

        {/* Pagination Card */}
        {purchases && purchases.length > 0 && (
          <PaginationCard
            page={page}
            totalPages={totalPages}
            setPage={setPage}
          />
        )}
      </section>
    </main>
  );
}
