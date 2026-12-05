import { Link } from 'react-router-dom';

export default function EmergencyBanner({ onDismiss }) {
  return (
    <div
      role="alert"
      className="mb-6 rounded-lg border-2 border-[#73223A] bg-[#F3E6EA] p-5 text-sm text-[#3A111D]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <h3 className="font-serif text-lg font-bold text-[#73223A]">
            If you are in immediate danger
          </h3>
          <p className="leading-relaxed">
            Your physical safety comes first. If it is unsafe to stay on this page, close this tab
            or return to the informational homepage, move to a safer location if possible, and reach
            out to a trusted person nearby or emergency services you know.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/support"
              className="inline-flex min-h-11 items-center rounded-md border border-[#73223A] bg-white px-4 py-2 font-semibold text-[#73223A] hover:bg-[#FAF7F2]"
            >
              View Support Directory
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center rounded-md bg-[#73223A] px-4 py-2 font-semibold text-white hover:bg-[#5B192D]"
            >
              Return to Public Homepage
            </Link>
          </div>
        </div>

        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-11 rounded-md border border-[#C89AA8] bg-white px-3 py-2 text-xs font-medium text-[#73223A] hover:bg-[#FAF7F2]"
          >
            Hide notice
          </button>
        ) : null}
      </div>
    </div>
  );
}
