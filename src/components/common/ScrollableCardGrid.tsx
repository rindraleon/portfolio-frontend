import { ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface ScrollableCardGridProps {
  children: React.ReactNode;
  scrollAmount?: number;
  className?: string;
  ariaLabel?: string;
  controls?: React.ReactNode;
  toolbarStart?: React.ReactNode;
  resetKey?: string;
}

const ScrollableCardGrid: React.FC<ScrollableCardGridProps> = ({
  children,
  scrollAmount,
  className = '',
  ariaLabel = 'Liste défilante',
  controls,
  toolbarStart,
  resetKey,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isAtStart, setIsAtStart] = useState(true);
  const [isAtEnd, setIsAtEnd] = useState(true);
  const [isScrollable, setIsScrollable] = useState(false);

  const checkScrollPosition = useCallback(() => {
    const element = scrollContainerRef.current;
    if (!element) return;

    const { scrollLeft, scrollWidth, clientWidth } = element;

    setIsAtStart(scrollLeft <= 2);
    setIsAtEnd(scrollLeft + clientWidth >= scrollWidth - 2);
    setIsScrollable(scrollWidth > clientWidth + 2);
  }, []);

  useEffect(() => {
    const element = scrollContainerRef.current;
    if (!element) return;

    checkScrollPosition();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', checkScrollPosition);
      return () => window.removeEventListener('resize', checkScrollPosition);
    }

    const observer = new ResizeObserver(checkScrollPosition);
    observer.observe(element);
    for (const child of Array.from(element.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [children, checkScrollPosition]);

  useEffect(() => {
    if (resetKey === undefined) return;
    const element = scrollContainerRef.current;
    if (!element) return;
    element.scrollTo({ left: 0, behavior: 'auto' });
    const frame = window.requestAnimationFrame(checkScrollPosition);
    return () => window.cancelAnimationFrame(frame);
  }, [resetKey, checkScrollPosition]);

  const scroll = useCallback(
    (direction: 'left' | 'right') => {
      const element = scrollContainerRef.current;
      if (!element) return;

      const firstCard = element.firstElementChild as HTMLElement | null;
      const gap = Number.parseFloat(getComputedStyle(element).columnGap || '0') || 0;
      const oneCard = firstCard ? firstCard.offsetWidth + gap : element.clientWidth;

      const amount = scrollAmount ?? oneCard;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      element.scrollBy({
        left: direction === 'left' ? -amount : amount,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    },
    [scrollAmount]
  );

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scroll('left');
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      scroll('right');
    }
  };

  const arrowClass =
    'grid size-10 place-items-center rounded-md border border-white/10 bg-white/5 text-zinc-300 ' +
    'transition-[background-color,border-color,color,opacity] duration-200 ease-out ' +
    'hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-300 ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090a] ' +
    'disabled:cursor-not-allowed disabled:opacity-0 motion-reduce:transition-none';

  return (
    <div className={cn('w-full', className)}>
      <div className="mb-3 flex min-h-10 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        {toolbarStart ? (
          <div className="min-w-0 text-sm text-zinc-400">{toolbarStart}</div>
        ) : (
          <span aria-hidden className="hidden sm:block" />
        )}

        <div className="flex min-h-10 items-center justify-end gap-2">
          {controls}
          <button
            type="button"
            onClick={() => scroll('left')}
            disabled={!isScrollable || isAtStart}
            aria-label="Défiler vers la gauche"
            className={cn(arrowClass, 'rounded-md')}
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            disabled={!isScrollable || isAtEnd}
            aria-label="Défiler vers la droite"
            className={cn(arrowClass, 'rounded-md')}
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      <div className="relative">
        <section
          ref={scrollContainerRef}
          onScroll={checkScrollPosition}
          onKeyDown={handleKeyDown}
          tabIndex={isScrollable ? 0 : -1}
          aria-label={ariaLabel}
          className={cn(
            'flex touch-auto overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth pb-4 motion-reduce:scroll-auto',
            'snap-x snap-proximity',
            '[-webkit-overflow-scrolling:touch]',
            'gap-4 sm:gap-5 lg:gap-6',
            'scrollbar-hide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090a]',
            '[&>*]:shrink-0'
          )}
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {children}
        </section>
      </div>
    </div>
  );
};

export default ScrollableCardGrid;
