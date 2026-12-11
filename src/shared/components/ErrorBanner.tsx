import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "../../app/store/hooks";
import { clearUnexpectedError } from "../../app/slice/errorSlice";

export default function ErrorBanner() {
  const dispatch = useAppDispatch();
  const visible = useAppSelector((state) => state.error.visible);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!visible) return;
    const dismissOnPageClick = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        bannerRef.current?.contains(event.target)
      ) {
        return;
      }
      dispatch(clearUnexpectedError());
    };

    document.addEventListener("click", dismissOnPageClick, true);

    return () => {
      document.removeEventListener("click", dismissOnPageClick, true);
    };
  }, [dispatch, visible]);

  if (!visible) return null;

  return (
    <div
      ref={bannerRef}
      className="flex items-center justify-between gap-4 border-b border-rose-400 bg-rose-100 px-6 py-4 text-rose-950"
    >
      <p role="alert">An unexpected error occured. Please try again.</p>
      <button
        type="button"
        onClick={() => dispatch(clearUnexpectedError())}
        aria-label="Dismiss error"
        className="rounded px-2 text-xl font-bold hover:bg-rose-200 focus:outline-none focus:ring-2 focus:ring-rose-700"
      >
        x
      </button>
    </div>
  );
}
