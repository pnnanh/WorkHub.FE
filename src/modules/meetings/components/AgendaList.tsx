import type { AgendaItem } from '../types/meeting.types';
import { Button } from '@/shared/components/ui/Button';

interface AgendaListProps {
  items: AgendaItem[];
  onDelete?: (itemId: string) => void;
  onEdit?: (item: AgendaItem) => void;
  isEditable?: boolean;
}

export const AgendaList = ({ items, onDelete, onEdit, isEditable }: AgendaListProps) => {
  if (items.length === 0) {
    return (
      <div className="text-center py-10 bg-muted rounded-xl border-2 border-dashed border-border">
        <p className="text-muted-foreground">No agenda items added yet</p>
      </div>
    );
  }

  const sortedItems = [...items].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-3">
      {sortedItems.map((item, index) => (
        <div
          key={item.id}
          className="group flex gap-4 p-4 bg-card border border-border rounded-xl hover:border-primary/20 hover:shadow-sm transition-all"
        >
          <div className="shrink-0 w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold text-lg">
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-semibold text-foreground">{item.title}</h4>
                {item.description && (
                  <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                )}
                <div className="flex items-center gap-2 mt-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-muted text-foreground">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {item.durationMinutes} min
                  </span>
                </div>
              </div>

              {isEditable && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {onEdit && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(item)}
                      className="text-muted-foreground hover:text-primary"
                    >
                      Edit
                    </Button>
                  )}
                  {onDelete && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(item.id)}
                      className="text-muted-foreground hover:text-red-600"
                    >
                      Delete
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};



