import { memo } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';

interface VirtualListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  estimateSize?: number;
  overscan?: number;
  className?: string;
  emptyMessage?: string;
}

/**
 * Virtual scrolling list component for large datasets
 * Renders only visible items for optimal performance
 */
export const VirtualList = memo(<T,>({
  items,
  renderItem,
  estimateSize = 50,
  overscan = 5,
  className = '',
  emptyMessage = 'No items to display',
}: VirtualListProps<T>) => {
  const parentRef = useRef<HTMLDivElement>(null);

  // TanStack Virtual returns imperative APIs that React Compiler marks as incompatible.
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
    overscan,
  });

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div ref={parentRef} className={`overflow-auto ${className}`}>
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => (
          <div
            key={virtualItem.key}
            data-index={virtualItem.index}
            ref={virtualizer.measureElement}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            {renderItem(items[virtualItem.index], virtualItem.index)}
          </div>
        ))}
      </div>
    </div>
  );
}) as <T>(props: VirtualListProps<T>) => React.ReactElement;

(VirtualList as { displayName?: string }).displayName = 'VirtualList';

interface VirtualGridProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  columnCount: number;
  estimateSize?: number;
  gap?: number;
  className?: string;
  emptyMessage?: string;
}

/**
 * Virtual scrolling grid component for large datasets
 */
export const VirtualGrid = memo(<T,>({
  items,
  renderItem,
  columnCount,
  estimateSize = 200,
  gap = 16,
  className = '',
  emptyMessage = 'No items to display',
}: VirtualGridProps<T>) => {
  const parentRef = useRef<HTMLDivElement>(null);

  // Calculate rows needed
  const rowCount = Math.ceil(items.length / columnCount);

  // TanStack Virtual returns imperative APIs that React Compiler marks as incompatible.
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
    overscan: 2,
  });

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div ref={parentRef} className={`overflow-auto ${className}`}>
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const startIndex = virtualRow.index * columnCount;
          const rowItems = items.slice(startIndex, startIndex + columnCount);

          return (
            <div
              key={virtualRow.key}
              data-index={virtualRow.index}
              ref={virtualizer.measureElement}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${virtualRow.start}px)`,
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${columnCount}, 1fr)`,
                  gap: `${gap}px`,
                }}
              >
                {rowItems.map((item, colIndex) => (
                  <div key={startIndex + colIndex}>
                    {renderItem(item, startIndex + colIndex)}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}) as <T>(props: VirtualGridProps<T>) => React.ReactElement;

(VirtualGrid as { displayName?: string }).displayName = 'VirtualGrid';
