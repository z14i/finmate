"use server"

import { baseUrl } from "@/types/api";

export async function verifyEmail(token: string) {
  const res = await fetch(`${baseUrl}/api/v1.0/auth/verify-email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message);
  }

  return res.json();
}
