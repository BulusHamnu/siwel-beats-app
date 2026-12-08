import Header from "../components/header";
import Footer from "../components/footer";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import TracksContainer from "../components/tracksContainer";
import type { Track } from "../components/trackCard";
import callApi from "../lib/callApi";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import TrackCardSkeleton from "../components/trackCardSkeleton";
import TrackCard from "../components/trackCard";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function MenuBtn({
  activeMenu,
  value,
  setGenre,
}: {
  activeMenu: string;
  value: string;
  setGenre: (value: string) => void;
}) {
  const current = activeMenu.toLowerCase() || "all";
  const isActive = value.toLowerCase() === current;

  return (
    <button
      onClick={() =>
        value.toLowerCase() === "all" ? setGenre("") : setGenre(value)
      }
      className={`${isActive ? "border-b border-amber-50" : ""} shrink-0 text-white font-bold cursor-pointer py-3 px-7 whitespace-nowrap hover:bg-[#6EACDA]/25 transition duration-300 ease-in-out`}
    >
      {value}
    </button>
  );
}

/* Tracks Page */
export default function Tracks() {
  const [page, setPage] = useState(1);
  const [pageNumbers, setPageNumbers] = useState<number[]>([1]);
  const [genre, setGenre] = useState<string>("");
  const searchBoxRef = useRef<HTMLInputElement | null>(null);

  const location = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState<string>(() => {
    return location.state?.search || "";
  });
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    if (location.state?.search) {
      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }
  }, [location, navigate]);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [page]);

  const {
    isLoading,
    data: res,
    error,
  } = useQuery({
    queryKey: ["tracks", String(page), genre, debouncedSearch],
    queryFn: async () => {
      const res = await callApi<Track[]>({
        method: "get",
        endpoint: `/tracks?page=${page}&limit=12&genre=${genre}&search=${encodeURIComponent(debouncedSearch)}`,
        withAuth: false,
      });

      return res;
    },
    placeholderData: keepPreviousData,
  });

  const tracks = res?.data || [];
  const totalPages = res?.pagination?.totalPage || 1;

  // Handle search box functionality
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 500);

    return () => clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    const resetPage = () => setPage(1);
    resetPage();
  }, [debouncedSearch, genre]);

  // Handle pagination card functionality
  useEffect(() => {
    const updateStates = () => {
      setPageNumbers(
        Array.from({ length: totalPages || 1 }, (_, i) => i + 1).slice(0, 5),
      );
    };

    updateStates();
  }, [totalPages]);

  function movePagesForward() {
    const newPageNumber = pageNumbers[pageNumbers.length - 1] + 1;

    if (newPageNumber > totalPages) return;

    setPageNumbers([...pageNumbers.slice(1), newPageNumber]);
  }

  function movePagesBackward() {
    const newPageNumber = pageNumbers[0] - 1;

    if (newPageNumber < 1) return;

    setPageNumbers([newPageNumber, ...pageNumbers.slice(0, -1)]);
  }

  return (
    <>
      <Header />
      <main className="flex flex-col flex-nowrap min-w-full ">
        <div className="text-black">
          <h1>Siwel Beats App</h1>
          <div className="bg-white flex flex-row flex-nowrap items-center m-4 max-w-xl min-[600px]:mx-auto">
            <input
              ref={searchBoxRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="tracks-search-box"
              placeholder="Find the best beat for your song.."
              className="border border-white min-h-full w-full p-2 focus:outline-none"
              type="text"
            />
            <button
              title="Search Tracks"
              onClick={() => {
                setSearch(searchBoxRef.current?.value.trim() || "");
              }}
              className="hover:bg-[#03346E]/87 transition duration-300 cursor-pointer p-2 bg-[#03346E] m-0.5 h-12 w-16 flex flex-row items-center justify-center rounded"
            >
              <Search size={25} color="white" />
            </button>
          </div>
          <div
            id="tab-menu"
            className="w-full flex flex-row flex-nowrap justify-start md:justify-center mx-auto bg-[#6EACDA]/15 mt-7 overflow-x-auto scrollbar-hide p-1"
          >
            {[
              "All",
              "HipHop/Rap",
              "UK Drills",
              "Afrobeat",
              "RnB",
              "Trap",
              "Rageton",
            ].map((value) => (
              <MenuBtn
                activeMenu={genre.trim()}
                value={value.trim()}
                setGenre={setGenre}
              />
            ))}
          </div>
        </div>

        <div className="p-5 text-white">
          {error ? (
            <p className="p-5">Unable to load tracks.</p>
          ) : isLoading ? (
            <TracksContainer>
              {Array.from({ length: 4 }).map((_, index) => (
                <TrackCardSkeleton key={index} />
              ))}
            </TracksContainer>
          ) : tracks && tracks.length > 0 ? (
            <>
              <TracksContainer>
                {tracks.map((track: Track) => (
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
            </>
          ) : (
            <div className="p-20">
              <h2>No Tracks available.</h2>
            </div>
          )}
        </div>
        {/* Pagination Card */}
        {tracks && tracks.length > 0 && (
          <div className="px-5">
            <div
              id="pagination-card"
              className="bg-[#6EACDA]/15 flex flex-row flex-nowrap justify-between gap-5 ml-auto max-w-fit p-2 text-white"
            >
              <button
                disabled={pageNumbers[0] === 1}
                className="cursor-pointer bg-[#4278B9] hover:bg-[#4278B9]/80 transition duration-300 ease-in py-2 px-4 rounded disabled:bg-[#4278B9]/50 disabled:cursor-not-allowed"
                onClick={movePagesBackward}
              >
                <ChevronLeft size={25} />
              </button>
              <div className="flex flex-row flex-nowrap gap-1 overflow-x-auto scrollbar-hide">
                {pageNumbers.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`py-2 px-4 block rounded hover:bg-[#4278B9]/80 transition duration-300 cursor-pointer border-2 border-[#4278B9]/30 ${page === p ? "bg-[#4278B9]/30" : ""}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <button
                disabled={pageNumbers[pageNumbers.length - 1] === totalPages}
                className="bg-[#4278B9] hover:bg-[#4278B9]/80 transition duration-300 ease-in py-2 px-4 rounded cursor-pointer disabled:bg-[#4278B9]/50 disabled:cursor-not-allowed"
                onClick={movePagesForward}
              >
                <ChevronRight size={25} />
              </button>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
