import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import Modal from './Modal';
import Button from './Button';
import Input from './Input';
import Textarea from './Textarea';

type DialogVariant = 'default' | 'destructive';

export interface ConfirmDialogOptions {
  title?: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: DialogVariant;
}

export interface PromptDialogOptions extends ConfirmDialogOptions {
  initialValue?: string;
  inputLabel?: string;
  placeholder?: string;
  multiline?: boolean;
}

interface DialogContextValue {
  confirm: (options: ConfirmDialogOptions) => Promise<boolean>;
  prompt: (options: PromptDialogOptions) => Promise<string | null>;
}

type ConfirmRequest = {
  kind: 'confirm';
  options: ConfirmDialogOptions;
  resolve: (value: boolean) => void;
};

type PromptRequest = {
  kind: 'prompt';
  options: PromptDialogOptions;
  resolve: (value: string | null) => void;
};

type DialogRequest = ConfirmRequest | PromptRequest;

const DialogContext = createContext<DialogContextValue | null>(null);

export const DialogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useTranslation('common');
  const [request, setRequest] = useState<DialogRequest | null>(null);
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  const closeRequest = useCallback(() => {
    setRequest(null);
    setInputValue('');
  }, []);

  const resolveAndClose = useCallback((result: boolean | string | null) => {
    if (!request) {
      return;
    }

    if (request.kind === 'confirm') {
      request.resolve(Boolean(result));
    } else {
      request.resolve(typeof result === 'string' ? result : null);
    }

    closeRequest();
  }, [closeRequest, request]);

  const confirm = useCallback((options: ConfirmDialogOptions) => {
    return new Promise<boolean>((resolve) => {
      setRequest({ kind: 'confirm', options, resolve });
    });
  }, []);

  const prompt = useCallback((options: PromptDialogOptions) => {
    return new Promise<string | null>((resolve) => {
      setInputValue(options.initialValue ?? '');
      setRequest({ kind: 'prompt', options, resolve });
    });
  }, []);

  useEffect(() => {
    if (!request || request.kind !== 'prompt') {
      return;
    }

    inputRef.current?.focus();
  }, [request]);

  useEffect(() => {
    return () => {
      if (!request) {
        return;
      }

      if (request.kind === 'confirm') {
        request.resolve(false);
      } else {
        request.resolve(null);
      }
    };
  }, [request]);

  const contextValue = useMemo<DialogContextValue>(() => ({ confirm, prompt }), [confirm, prompt]);

  const dialogTitle = request?.options.title ?? t(request?.kind === 'prompt' ? 'dialogs.promptTitle' : 'dialogs.confirmTitle');
  const cancelLabel = request?.options.cancelLabel ?? t('common.cancel');
  const confirmLabel = request?.options.confirmLabel ?? t('common.confirm');
  const isDestructive = request?.options.variant === 'destructive';

  return (
    <DialogContext.Provider value={contextValue}>
      {children}
      <Modal
        open={request !== null}
        onClose={() => resolveAndClose(request?.kind === 'prompt' ? null : false)}
        title={dialogTitle}
        size={request?.kind === 'prompt' && request.options.multiline ? 'md' : 'sm'}
        footer={
          request ? (
            <div className="flex items-center justify-end gap-3">
              <Button variant="outline" onClick={() => resolveAndClose(request.kind === 'prompt' ? null : false)}>
                {cancelLabel}
              </Button>
              <Button
                variant={isDestructive ? 'destructive' : 'primary'}
                onClick={() => resolveAndClose(request.kind === 'prompt' ? inputValue : true)}
              >
                {confirmLabel}
              </Button>
            </div>
          ) : null
        }
      >
        {request && (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-muted-foreground">{request.options.description}</p>
            {request.kind === 'prompt' && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                  {request.options.inputLabel ?? t('dialogs.inputLabel')}
                </label>
                {request.options.multiline ? (
                  <Textarea
                    ref={inputRef as React.Ref<HTMLTextAreaElement>}
                    value={inputValue}
                    onChange={(event) => setInputValue(event.target.value)}
                    placeholder={request.options.placeholder}
                    rows={4}
                  />
                ) : (
                  <Input
                    ref={inputRef as React.Ref<HTMLInputElement>}
                    value={inputValue}
                    onChange={(event) => setInputValue(event.target.value)}
                    placeholder={request.options.placeholder}
                  />
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </DialogContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useDialog = (): DialogContextValue => {
  const context = useContext(DialogContext);

  if (!context) {
    throw new Error('useDialog must be used within a DialogProvider');
  }

  return context;
};

export default DialogProvider;