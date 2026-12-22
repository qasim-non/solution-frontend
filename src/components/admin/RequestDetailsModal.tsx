import React from 'react';
import { CalendarDays, ExternalLink, FileText, Phone, X } from 'lucide-react';
import type { ProjectRequest } from '../../types/api';
import { RequestStatusBadge } from './StatusBadge';

interface RequestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: ProjectRequest | null;
}

const systemTypeLabels: Record<string, string> = {
  Web: 'موقع إلكتروني',
  Website: 'موقع إلكتروني',
  'Mobile App': 'تطبيق جوال',
  'Mobile Application': 'تطبيق جوال',
  'Desktop Application': 'تطبيق مكتبي',
};

const whatsappHref = (mobile?: string): string | null => {
  const digits = (mobile ?? '').replace(/\\D/g, '');
  return digits ? `https://wa.me/${digits}` : null;
};

const socialHref = (url: string): string =>
  url.startsWith('http') ? url : `https://${url}`;

export const RequestDetailsModal: React.FC<RequestDetailsModalProps> = ({
  isOpen,
  onClose,
  request,
}) => {
  if (!isOpen || !request) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-details-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-outline-variant/50 bg-surface shadow-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-outline-variant/40 bg-surface-container-low px-5 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-bold text-on-surface-variant">طلب مشروع</p>
            <h2 id="request-details-title" className="mt-1 text-lg font-extrabold text-on-surface">
              تفاصيل الطلب #{request.id}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق تفاصيل الطلب"
            className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="space-y-5 overflow-y-auto p-5 sm:p-6">
          <section className="rounded-xl bg-surface-container-low p-4">
            <p className="text-xs font-semibold text-on-surface-variant">اسم المشروع</p>
            <h3 className="mt-1 text-base font-extrabold text-on-surface">
              {request.project_name}
            </h3>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <RequestStatusBadge status={request.status} />
              <span className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant">
                <CalendarDays className="h-3.5 w-3.5" />
                {new Date(request.created_at).toLocaleString('ar-SA')}
              </span>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-outline-variant/50 p-4">
              <p className="text-xs font-semibold text-on-surface-variant">رقم الهاتف</p>
              {whatsappHref(request.mobile) ? (
                <a
                  href={whatsappHref(request.mobile) ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="mt-2 inline-flex items-center gap-2 font-bold text-primary underline decoration-dotted underline-offset-2"
                >
                  <Phone className="h-4 w-4" />
                  {request.mobile}
                </a>
              ) : (
                <p className="mt-2 text-sm font-bold text-on-surface">{request.mobile || '—'}</p>
              )}
            </div>
            <div className="rounded-xl border border-outline-variant/50 p-4">
              <p className="text-xs font-semibold text-on-surface-variant">نوع النظام</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(request.system_types ?? []).length > 0 ? (
                  request.system_types?.map((type, index) => {
                    const name = type.name || '—';
                    return (
                      <span
                        key={`${name}-${index}`}
                        className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-bold text-on-primary-fixed-variant"
                      >
                        {systemTypeLabels[name] ?? name}
                      </span>
                    );
                  })
                ) : (
                  <span className="text-sm text-on-surface-variant">—</span>
                )}
              </div>
            </div>
          </div>

          <section>
            <h3 className="text-sm font-bold text-on-surface">وصف الطلب</h3>
            <p className="mt-2 whitespace-pre-wrap rounded-xl border border-outline-variant/50 bg-surface-container-low p-4 text-sm leading-7 text-on-surface">
              {request.description?.trim() || 'لم يضف العميل وصفاً للطلب'}
            </p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-on-surface">حسابات التواصل</h3>
            {(request.social_media_accounts ?? []).length === 0 ? (
              <p className="mt-2 rounded-xl bg-surface-container-low p-4 text-sm text-on-surface-variant">
                لا توجد حسابات تواصل مضافة لهذا الطلب
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {request.social_media_accounts?.map((account, index) => (
                  <a
                    key={`${account.platform_id}-${index}`}
                    href={socialHref(account.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-outline-variant/50 p-3 text-sm transition-colors hover:bg-surface-container-low"
                  >
                    <span className="min-w-0">
                      <span className="block font-bold text-on-surface">
                        {account.platform?.name || 'منصة تواصل'}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-on-surface-variant" dir="ltr">
                        {account.url}
                      </span>
                    </span>
                    <ExternalLink className="h-4 w-4 shrink-0 text-primary" />
                  </a>
                ))}
              </div>
            )}
          </section>
        </div>

        <footer className="flex justify-end border-t border-outline-variant/40 bg-surface-container-low px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-on-primary transition-colors hover:bg-primary-container"
          >
            إغلاق
          </button>
        </footer>
      </div>
    </div>
  );
};
