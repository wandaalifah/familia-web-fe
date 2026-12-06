"use client";

interface PagerControlsProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

// Previous / next with the current position; renders nothing for a single page
const PagerControls = ({ page, totalPages, onPageChange }: PagerControlsProps) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between pt-2 text-xs">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="px-3 py-1.5 rounded-lg bg-stone-100 text-slate-700 font-semibold disabled:opacity-40"
      >
        Sebelumnya
      </button>
      <span className="text-slate-500">
        Halaman {page} dari {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="px-3 py-1.5 rounded-lg bg-stone-100 text-slate-700 font-semibold disabled:opacity-40"
      >
        Berikutnya
      </button>
    </div>
  );
};

export default PagerControls;
