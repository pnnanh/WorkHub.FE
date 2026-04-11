import { useTranslation } from 'react-i18next';

export const ChatEmptyState = () => {
  const { t } = useTranslation('chat');

  return (
    <div className="flex-1 flex items-center justify-center bg-muted">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-foreground mb-2">
          {t('selectConversation')}
        </h2>
        <p className="text-muted-foreground">
          {t('selectConversationHint')}
        </p>
      </div>
    </div>
  );
};

export default ChatEmptyState;