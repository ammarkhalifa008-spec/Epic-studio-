import { useRef, useState } from 'react';
import { Cloud, CloudCheck, Download, LogOut, Upload } from 'lucide-react';

export interface CloudUserView {
  uid: string;
  displayName: string | null;
  email: string | null;
}

interface CloudSaveControlProps {
  user: CloudUserView | null;
  status: 'idle' | 'syncing' | 'saved' | 'error';
  message: string;
  onSignIn: () => void;
  onSignOut: () => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => void;
  align?: 'right' | 'center';
}

export function CloudSaveControl({
  user,
  status,
  message,
  onSignIn,
  onSignOut,
  onExportBackup,
  onImportBackup,
  align = 'right',
}: CloudSaveControlProps) {
  const [open, setOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const label = user
    ? status === 'syncing'
      ? 'Saving...'
      : status === 'error'
        ? 'Sync Issue'
        : 'Cloud Saved'
    : 'Save Progress';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportBackup(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className={`pointer-events-auto relative flex flex-col gap-1.5 ${
        align === 'center' ? 'items-center' : 'items-end'
      }`}
    >
      <div className="flex items-center gap-1.5">
        {user ? (
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            data-testid="cloud-save-btn"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.88)' }}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-emerald-400/45 px-3 py-1.5 text-xs font-extrabold text-emerald-200 transition-colors hover:border-emerald-300"
          >
            <CloudCheck className="h-4 w-4 shrink-0 text-emerald-300" />
            <span>{label}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            data-testid="cloud-save-btn"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.88)' }}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-white/25 px-3 py-1.5 text-xs font-extrabold text-white transition-colors hover:border-amber-300"
          >
            <Cloud className="h-4 w-4 shrink-0 text-amber-300" />
            <span>{label}</span>
          </button>
        )}
      </div>

      {open && (
        <div
          className={`absolute top-full z-40 mt-1.5 w-[240px] rounded-2xl border-2 border-[#0f172a] p-3 text-left text-white shadow-[0_10px_0_rgba(10,15,26,0.7)] ${
            align === 'center' ? 'left-1/2 -translate-x-1/2' : 'right-0'
          }`}
          style={{ backgroundColor: 'rgba(19, 29, 46, 0.96)' }}
        >
          {user ? (
            <>
              <div className="text-xs font-extrabold text-emerald-300">Auto-Backup Active</div>
              <div className="mt-0.5 truncate text-[11px] font-semibold text-slate-200">
                {user.displayName || user.email || 'Signed in'}
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-slate-300">
                Coins, unlocked characters, and best score stay saved across every update.
              </p>
            </>
          ) : (
            <>
              <div className="text-xs font-extrabold text-amber-300">Keep Everything Safe</div>
              <p className="mt-1 text-[11px] leading-snug text-slate-300">
                Sign in with Google so coins and unlocked characters never reset when the game updates.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSignIn();
                }}
                className="mt-2.5 flex min-h-[36px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#0f172a] bg-[#facc15] px-3 py-1.5 text-xs font-extrabold text-[#0f172a] hover:brightness-105"
              >
                <Cloud className="h-3.5 w-3.5" />
                <span>Sign in with Google</span>
              </button>
            </>
          )}

          {message && (
            <div className="mt-2 rounded-lg bg-slate-900/80 px-2 py-1 text-[11px] font-semibold text-amber-200">
              {message}
            </div>
          )}

          <div className="mt-2.5 flex flex-col gap-1.5 border-t border-white/10 pt-2.5">
            <button
              type="button"
              onClick={onExportBackup}
              className="flex min-h-[32px] w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-slate-800 px-2.5 text-[11px] font-bold text-slate-100 hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Save File</span>
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex min-h-[32px] w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-slate-800 px-2.5 text-[11px] font-bold text-slate-100 hover:bg-slate-700"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Restore Save File</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            {user && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onSignOut();
                }}
                className="flex min-h-[32px] w-full items-center justify-center gap-1.5 rounded-lg border border-red-400/25 bg-slate-900 px-2.5 text-[11px] font-bold text-red-200 hover:bg-red-950/60"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
