import { figmaAssets } from '../assets/figma';

export function MessagesPage() {
  return (
    <div className="px-4 py-10 sm:px-8 lg:px-[48px]">
      <div className="mx-auto max-w-xl rounded-[16px] border border-[#DBDBDB] bg-[#F5F5F5]/60 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm">
          <img src={figmaAssets.iconNavMessages} alt="" className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-[22px] font-semibold text-[#0D062D]">
          Messages (Demo UI Only)
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-[#787486]">
          Direct workspace messaging is shown in the sidebar to faithfully preserve the Figma
          navigation structure, and is disabled in this MVP. For real database-persisted
          collaboration, open any task card and post task comments.
        </p>
      </div>
    </div>
  );
}
