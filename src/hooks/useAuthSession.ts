"use client";

import { useAuthSessionContext } from "@/contexts/AuthSessionContext"

export function useAuthSession() {
  return useAuthSessionContext()
}

