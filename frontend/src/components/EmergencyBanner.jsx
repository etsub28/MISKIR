import { Link } from 'react-router-dom';

export default function EmergencyBanner({ onDismiss }) {
  return (
    <div
      role="alert"
      className="mb-6 border-2 border-red-700 bg-red-50 p-4 font-sans text-sm text-red-950"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <h3 className="font-serif text-lg font-bold text-red-900">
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
              className="inline-flex min-h-11 items-center border border-red-800 bg-white px-4 py-2 font-medium text-red-900 hover:bg-red-100"
            >
              View Support Directory
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center bg-red-800 px-4 py-2 font-medium text-white hover:bg-red-900"
            >
              Return to Public Homepage
            </Link>
          </div>
        </div>

        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-11 border border-red-400 px-3 py-2 text-xs font-medium text-red-900 hover:bg-red-100"
          >
            Hide notice
          </button>
        ) : null}
      </div>
    </div>
  );
}
