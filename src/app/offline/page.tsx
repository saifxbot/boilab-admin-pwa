export const metadata = { title: 'Offline — Boilab Admin' };

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-8 text-center">
      <h1 className="text-xl font-semibold">You’re offline</h1>
      <p className="max-w-sm text-sm text-neutral-500">
        The Boilab admin console needs a connection to load. Reconnect and try
        again — the app will pick up where you left off.
      </p>
    </div>
  );
}
