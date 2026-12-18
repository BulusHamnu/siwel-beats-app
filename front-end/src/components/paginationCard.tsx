import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

/* Pagination Card */
export default function PaginationCard({
  page,
  totalPages,
  setPage,
}: {
  page: number;
  totalPages: number;
  setPage: (value: number) => void;
}) {
  const [pageNumbers, setPageNumbers] = useState<number[]>([1]);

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

  useEffect(() => {
    const updateStates = () => {
      setPageNumbers(
        Array.from({ length: totalPages || 1 }, (_, i) => i + 1).slice(0, 5),
      );
    };

    updateStates();
  }, [totalPages, setPageNumbers]);

  return (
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
  );
}
