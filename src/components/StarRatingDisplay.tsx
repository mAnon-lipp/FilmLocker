export default function StarRatingDisplay({
  value,
  emptyClassName = 'text-brown/30',
  filledClassName = 'text-wine',
  showValue = true,
}: {
  value: number;
  emptyClassName?: string;
  filledClassName?: string;
  showValue?: boolean;
}) {
  return (
    <span
      className="inline-flex items-center gap-1"
      aria-label={`${value.toLocaleString('fr-FR')} sur 5`}
    >
      <span className="flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => {
          const fillPercent =
            Math.min(1, Math.max(0, value - star + 1)) * 100;

          return (
            <span key={star} className="relative h-4 w-4">
              <svg
                viewBox="0 0 24 24"
                className={`h-4 w-4 fill-current opacity-30 ${emptyClassName}`}
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              {fillPercent > 0 && (
                <span
                  className="absolute inset-y-0 left-0 overflow-hidden"
                  style={{ width: `${fillPercent}%` }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className={`h-4 w-4 fill-current ${filledClassName}`}
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </span>
              )}
            </span>
          );
        })}
      </span>
      {showValue && <span>{value.toLocaleString('fr-FR')} / 5</span>}
    </span>
  );
}
