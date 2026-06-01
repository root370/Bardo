'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('应用错误:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-black">
      <div className="max-w-md rounded-lg border border-amber-900/30 bg-black/80 p-8 text-center backdrop-blur-sm">
        <div className="mb-4 text-6xl">⚠️</div>
        <h2 className="mb-2 text-2xl font-bold text-amber-500">出错了</h2>
        <p className="mb-6 text-gray-400">
          应用遇到了意外错误，请尝试重新加载页面。
        </p>
        {error.message && (
          <p className="mb-6 rounded bg-red-950/30 p-3 text-sm text-red-400">
            {error.message}
          </p>
        )}
        <button
          onClick={reset}
          className="rounded-lg bg-amber-600 px-6 py-2 font-medium text-black transition-colors hover:bg-amber-500"
        >
          重试
        </button>
      </div>
    </div>
  );
}
