// apps/frontend/src/utils/apiError.ts
import axios from 'axios';
export const getApiErrorMessage = (
    error: unknown,
    fallbackMessage = 'An unexpected error occurred.',
): string => {
    if (axios.isAxiosError(error)) {
        return error.response?.data?.message || error.message || fallbackMessage;
    }
    if (error instanceof Error) {
        return error.message;
    }
    return fallbackMessage;
};