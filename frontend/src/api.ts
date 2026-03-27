import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export type CandidateSession = {
  accessToken: string;
  candidate: {
    id: string;
    email: string | null;
    name: string | null;
    lastLoginAt: string;
  };
};

export async function exchangeMicrosoftCode(input: {
  code: string;
  redirectUri: string;
  nonce: string;
}): Promise<CandidateSession> {
  try {
    const { data } = await api.post<CandidateSession>("/auth/microsoft", input);
    return data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : Array.isArray(error.response?.data?.message)
            ? error.response?.data?.message.join(', ')
            : error.message;

      throw new Error(message);
    }

    throw error;
  }
}
