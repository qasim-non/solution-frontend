import type { ApiErrorResponse } from '../types/api';

interface ApiErrorLike {
  response?: {
    status?: number;
    data?: ApiErrorResponse;
    headers?: Record<string, unknown>;
  };
  message?: string;
}

const asApiError = (error: unknown): ApiErrorLike | null =>
  error && typeof error === 'object' ? (error as ApiErrorLike) : null;

export type PublicSubmissionType = 'developer' | 'project' | 'contact';

const PUBLIC_SUBMISSION_LABELS: Record<PublicSubmissionType, string> = {
  developer: 'تسجيل المطورين',
  project: 'طلبات المشاريع',
  contact: 'رسائل التواصل',
};

export const getRateLimitErrorMessage = (
  error: unknown,
  submissionType: PublicSubmissionType
): string | null => {
  const response = asApiError(error)?.response;

  if (response?.status !== 429) {
    return null;
  }

  const quota = response.data?.data;

  if (
    quota &&
    typeof quota.limit === 'number' &&
    typeof quota.used === 'number' &&
    typeof quota.retry_at === 'string'
  ) {
    return `لقد وصلت إلى الحد اليومي المسموح لـ ${PUBLIC_SUBMISSION_LABELS[submissionType]} (${quota.used} من ${quota.limit}). يمكنك إعادة المحاولة بعد منتصف الليل.`;
  }

  const retryAfter = Number(
    response.headers?.['retry-after'] ?? response.headers?.['Retry-After']
  );

  if (Number.isFinite(retryAfter) && retryAfter > 0) {
    return `لقد أرسلت طلبات كثيرة خلال وقت قصير. يرجى الانتظار ${Math.ceil(retryAfter)} ثانية ثم المحاولة مرة أخرى.`;
  }

  return 'لقد تجاوزت عدد الطلبات المسموح به خلال وقت قصير. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.';
}

export const getApiErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  const apiError = asApiError(error);
  return apiError?.response?.data?.message || apiError?.message || fallback;
};

export const getApiErrorStatus = (error: unknown): number | undefined =>
  asApiError(error)?.response?.status;

export const isConflictError = (error: unknown): boolean =>
  getApiErrorStatus(error) === 409;

export const getValidationErrors = (
  error: unknown
): Record<string, string[]> => asApiError(error)?.response?.data?.errors ?? {};
