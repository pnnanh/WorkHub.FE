import type { AgendaItem } from '../types/meeting.types';

interface AgendaListProps {
  items: AgendaItem[];
}

export const AgendaList = ({ items }: AgendaListProps) => {
  if (items.length === 0) {
    return (
      <div className="text-center py-6 text-gray-500">
        No agenda items added yet
      </div>
    );
  }

  const sortedItems = [...items].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-2">
      {sortedItems.map((item, index) => (
        <div key={item.id} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
          <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold">
            {index + 1}
          </div>
          <div className="flex-1">
            <h4 className="font-medium">{item.title}</h4>
            {item.description && (
              <p className="text-sm text-gray-600 mt-1">{item.description}</p>
            )}
            <div className="text-xs text-gray-500 mt-1">
              Duration: {item.durationMinutes} minutes
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
