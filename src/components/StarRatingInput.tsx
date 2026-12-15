'use client';

import { useState } from 'react';

export default function StarRatingInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (val: number) => void;
}) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const displayValue = hoverValue !== null ? hoverValue : value;

  return (
    <div
      className="flex select-none items-center gap-1"
      onMouseLeave={() => setHoverValue(null)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const isFull = displayValue >= star;
        const isHalf = !isFull && displayValue >= star - 0.5;

        return (
          <div key={star} className="relative w-7 h-7 cursor-pointer">
            <svg
              viewBox="0 0 24 24"
              className="h-7 w-7 fill-current text-brown/30"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>

            {(isFull || isHalf) && (
              <div
                className="absolute inset-0 overflow-hidden pointer-events-none"
                style={{ width: isHalf ? '50%' : '100%' }}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-7 w-7 fill-current text-wine"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </div>
            )}

            <button
              type="button"
              aria-label={`${star - 0.5} étoiles`}
              onMouseEnter={() => setHoverValue(star - 0.5)}
              onClick={() => onChange(star - 0.5)}
              className="absolute inset-y-0 left-0 w-1/2 cursor-pointer"
            />

            <button
              type="button"
              aria-label={`${star} étoiles`}
              onMouseEnter={() => setHoverValue(star)}
              onClick={() => onChange(star)}
              className="absolute inset-y-0 right-0 w-1/2 cursor-pointer"
            />
          </div>
        );
      })}

      <span className="ml-2 min-w-12 text-sm font-bold text-wine">
        {displayValue.toFixed(1)} / 5
      </span>
    </div>
  );
}