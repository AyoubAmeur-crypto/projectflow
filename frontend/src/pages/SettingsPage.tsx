import { useState } from 'react';
import { useToast } from '../components/ui/Toast';

const PREF_DEFAULT_VIEW = 'projectflow.defaultView';

export function SettingsPage() {
  const { notify } = useToast();
  const [defaultView, setDefaultView] = useState<'board' | 'list'>(() => {
    return localStorage.getItem(PREF_DEFAULT_VIEW) === 'list' ? 'list' : 'board';
  });

  const handleSave = (view: 'board' | 'list') => {
    setDefaultView(view);
    localStorage.setItem(PREF_DEFAULT_VIEW, view);
    notify(`Saved default board view preference: ${view}`, 'success');
  };

  return (
    <div className="px-4 py-8 sm:px-8 lg:px-[48px]">
      <h1 className="text-[28px] font-semibold text-[#0D062D]">Workspace Settings</h1>
      <p className="mt-1 text-[14px] text-[#787486]">
        Local browser UI preferences and design attribution.
      </p>

      <div className="mt-6 max-w-xl space-y-6">
        <div className="rounded-[16px] border border-[#DBDBDB] bg-white p-5">
          <h2 className="text-[16px] font-semibold text-[#0D062D]">Default Project View</h2>
          <p className="mt-1 text-[13px] text-[#787486]">
            Choose whether project boards open in Kanban Board or List mode by default.
          </p>
          <div className="mt-4 flex gap-3">
            {(['board', 'list'] as const).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => handleSave(view)}
                className={`rounded-[6px] border px-4 py-2 text-[14px] font-medium capitalize ${
                  defaultView === view
                    ? 'border-[#5030E5] bg-[#5030E5] text-white'
                    : 'border-[#DBDBDB] bg-white text-[#787486] hover:bg-[#F5F5F5]'
                }`}
              >
                {view} view
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[16px] border border-[#DBDBDB] bg-[#F5F5F5]/60 p-5">
          <h2 className="text-[15px] font-semibold text-[#0D062D]">Design Attribution</h2>
          <p className="mt-1 text-[13px] text-[#787486]">
            Visual interface based on the Figma Community template{' '}
            <span className="font-medium text-[#0D062D]">
              Project Management Dashboard (Community)
            </span>{' '}
            (<span className="font-medium">www.nickelfox.com</span>).
          </p>
        </div>
      </div>
    </div>
  );
}
