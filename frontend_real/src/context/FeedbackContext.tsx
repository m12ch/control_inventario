'use client';

import React, { createContext, ReactNode, useCallback, useContext, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Toast } from 'primereact/toast';

type NotificationSeverity = 'success' | 'info' | 'warn' | 'error';

type ConfirmationOptions = {
    title: string;
    message: string;
    detail?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    tone?: 'warning' | 'danger';
};

type FeedbackContextValue = {
    notify: (severity: NotificationSeverity, summary: string, detail?: string) => void;
    confirm: (options: ConfirmationOptions) => Promise<boolean>;
};

const FeedbackContext = createContext<FeedbackContextValue | undefined>(undefined);

export function FeedbackProvider({ children }: { children: ReactNode }) {
    const toastRef = useRef<Toast>(null);
    const confirmationResolver = useRef<((accepted: boolean) => void) | null>(null);
    const [confirmation, setConfirmation] = useState<ConfirmationOptions | null>(null);

    const notify = useCallback((severity: NotificationSeverity, summary: string, detail?: string) => {
        toastRef.current?.show({ severity, summary, detail, life: 4500 });
    }, []);

    const confirm = useCallback((options: ConfirmationOptions) => {
        return new Promise<boolean>((resolve) => {
            confirmationResolver.current?.(false);
            confirmationResolver.current = resolve;
            setConfirmation(options);
        });
    }, []);

    const resolveConfirmation = (accepted: boolean) => {
        const resolve = confirmationResolver.current;
        confirmationResolver.current = null;
        setConfirmation(null);
        resolve?.(accepted);
    };

    const tone = confirmation?.tone ?? 'warning';

    return (
        <FeedbackContext.Provider value={{ notify, confirm }}>
            {children}
            <Toast ref={toastRef} position="top-right" />
            <Dialog
                header={confirmation?.title}
                visible={confirmation !== null}
                onHide={() => resolveConfirmation(false)}
                modal
                draggable={false}
                style={{ width: 'min(92vw, 430px)' }}
                className="app-confirmation-dialog"
                closable
            >
                {confirmation && (
                    <>
                        <div className="flex align-items-start gap-3 py-2">
                            <span
                                className={`flex align-items-center justify-content-center border-circle flex-shrink-0 ${tone === 'danger' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'}`}
                                style={{ width: '2.75rem', height: '2.75rem' }}
                                aria-hidden="true"
                            >
                                <i className={`pi ${tone === 'danger' ? 'pi-trash' : 'pi-exclamation-triangle'} text-xl`} />
                            </span>
                            <div>
                                <p className="font-semibold text-surface-900 dark:text-surface-0 mt-1 mb-2">{confirmation.message}</p>
                                {confirmation.detail && <p className="text-sm text-surface-600 dark:text-surface-400 m-0">{confirmation.detail}</p>}
                            </div>
                        </div>
                        <div className="flex justify-content-end gap-2 mt-4">
                            <Button
                                label={confirmation.cancelLabel ?? 'Cancelar'}
                                type="button"
                                outlined
                                severity="secondary"
                                onClick={() => resolveConfirmation(false)}
                            />
                            <Button
                                label={confirmation.confirmLabel ?? 'Confirmar'}
                                icon="pi pi-check"
                                type="button"
                                severity={tone === 'danger' ? 'danger' : 'warning'}
                                onClick={() => resolveConfirmation(true)}
                                autoFocus
                            />
                        </div>
                    </>
                )}
            </Dialog>
        </FeedbackContext.Provider>
    );
}

export function useFeedback() {
    const context = useContext(FeedbackContext);
    if (!context) throw new Error('useFeedback debe usarse dentro de FeedbackProvider');
    return context;
}
