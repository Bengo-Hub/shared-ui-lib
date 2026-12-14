'use client';

import { useCallback, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  SignatureApiError,
  deleteMySignature,
  fetchMySignatureImage,
  fetchMySignatureMeta,
  saveMySignature,
  type SignatureApiConfig,
  type SignatureMeta,
} from './signature-api';

export interface UseMySignatureOptions extends SignatureApiConfig {
  /** Set false to skip every call, e.g. before sign-in or for users who never sign. */
  enabled?: boolean;
  /** Also fetch the PNG for display. Default true; approval flows that only need `exists` can skip it. */
  withImage?: boolean;
}

export interface UseMySignatureResult {
  meta: SignatureMeta | undefined;
  exists: boolean;
  version: string | undefined;
  updatedAt: string | undefined;
  /** Object URL of the saved PNG for an <img>. Revoked when it changes or on unmount. */
  imageUrl: string | null;
  isLoading: boolean;
  isImageLoading: boolean;
  /** True once the meta call has answered, so "no signature" is known, not assumed. */
  isReady: boolean;
  error: Error | null;
  save: (signatureDataUrl: string) => Promise<void>;
  remove: () => Promise<void>;
  isSaving: boolean;
  isRemoving: boolean;
  refetch: () => void;
}

/** Root of every signature cache key; invalidate it to drop all cached signature state. */
export const MY_SIGNATURE_QUERY_KEY = ['codevertex', 'my-signature'] as const;

function retryUnlessClientError(failureCount: number, error: unknown): boolean {
  if (error instanceof SignatureApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 2;
}

/**
 * The signed-in user's saved signature from auth-api: whether one exists, its version, the
 * image for display, and save/remove. Every component that uses it with the same base URL
 * and user shares one cache, so the prompt, the profile card and an approval dialog stay in step.
 */
export function useMySignature({
  authApiBase,
  getAccessToken,
  userKey,
  enabled = true,
  withImage = true,
}: UseMySignatureOptions): UseMySignatureResult {
  const queryClient = useQueryClient();
  const config: SignatureApiConfig = { authApiBase, getAccessToken, userKey };
  const baseKey = [...MY_SIGNATURE_QUERY_KEY, authApiBase, userKey ?? ''] as const;
  const active = enabled && !!authApiBase;

  const metaQuery = useQuery({
    queryKey: [...baseKey, 'meta'],
    queryFn: () => fetchMySignatureMeta(config),
    enabled: active,
    staleTime: 5 * 60_000,
    retry: retryUnlessClientError,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
  });

  const meta = metaQuery.data;
  const exists = !!meta?.exists;
  const version = meta?.version;

  // The version is in the key, so a replacement fetches the new image and the old one ages out.
  const imageQuery = useQuery({
    queryKey: [...baseKey, 'image', version ?? meta?.updated_at ?? ''],
    queryFn: () => fetchMySignatureImage(config, version),
    enabled: active && withImage && exists,
    staleTime: Infinity,
    gcTime: 10 * 60_000,
    retry: retryUnlessClientError,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
  });

  const blob = exists ? imageQuery.data : undefined;
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!blob) {
      setImageUrl(null);
      return;
    }
    const url = URL.createObjectURL(blob);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  const invalidate = useCallback(
    () => queryClient.invalidateQueries({ queryKey: [...MY_SIGNATURE_QUERY_KEY, authApiBase] }),
    [queryClient, authApiBase],
  );

  const saveMutation = useMutation({
    mutationFn: (dataUrl: string) => saveMySignature(config, dataUrl),
    onSuccess: invalidate,
  });

  const removeMutation = useMutation({
    mutationFn: () => deleteMySignature(config),
    onSuccess: async () => {
      queryClient.setQueryData<SignatureMeta>([...baseKey, 'meta'], { exists: false });
      await invalidate();
    },
  });

  const { mutateAsync: saveAsync } = saveMutation;
  const { mutateAsync: removeAsync } = removeMutation;
  const { refetch: refetchMeta } = metaQuery;

  const save = useCallback(
    async (dataUrl: string) => {
      await saveAsync(dataUrl);
    },
    [saveAsync],
  );
  const remove = useCallback(async () => {
    await removeAsync();
  }, [removeAsync]);
  const refetch = useCallback(() => {
    void refetchMeta();
  }, [refetchMeta]);

  return {
    meta,
    exists,
    version,
    updatedAt: meta?.updated_at,
    imageUrl,
    isLoading: active && metaQuery.isLoading,
    isImageLoading: active && withImage && exists && imageQuery.isLoading,
    isReady: metaQuery.isSuccess,
    error: (metaQuery.error as Error | null) ?? null,
    save,
    remove,
    isSaving: saveMutation.isPending,
    isRemoving: removeMutation.isPending,
    refetch,
  };
}
