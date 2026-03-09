import { FileType } from '../types/file.types';
import { useTranslation } from 'react-i18next';

interface FileSidebarProps {
    selectedType?: FileType;
    onSelectType: (type?: FileType) => void;
}

export const FileSidebar = ({ selectedType, onSelectType }: FileSidebarProps) => {
        const { t } = useTranslation('files');

    const categories = [
        { label: t('fileTypes.all'), type: undefined, icon: '📁' },
        { label: t('fileTypes.documents'), type: FileType.Document, icon: '📄' },
        { label: t('fileTypes.images'), type: FileType.Image, icon: '🖼️' },
        { label: t('fileTypes.videos'), type: FileType.Video, icon: '🎥' },
        { label: t('fileTypes.audio'), type: FileType.Audio, icon: '🎵' },
        { label: t('fileTypes.archives'), type: FileType.Archive, icon: '🗜️' },
    ];

    return (
        <div className="w-64 shrink-0 space-y-6">
            <nav className="space-y-1">
                {categories.map((cat) => (
                    <button
                        key={cat.label}
                        onClick={() => onSelectType(cat.type)}
                        className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${selectedType === cat.type
                            ? 'bg-primary/10 text-primary'
                            : 'text-foreground hover:bg-accent'
                            }`}
                    >
                        <span className="text-lg">{cat.icon}</span>
                        {cat.label}
                    </button>
                ))}
            </nav>

            <div className="pt-6 border-t border-border">
                <h4 className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    Storage
                </h4>
                <div className="px-4 space-y-2">
                    <div className="w-full bg-muted rounded-full h-1.5">
                        <div className="bg-primary h-1.5 rounded-full" style={{ width: '45%' }} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                        1.2 GB of 2.0 GB used
                    </p>
                </div>
            </div>
        </div>
    );
};


