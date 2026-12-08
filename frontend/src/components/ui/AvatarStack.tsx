import { resolveFigmaAsset } from '../../assets/figma';
import { getInitials } from '../../lib/utils';
import { Member } from '../../types/api';

interface AvatarStackProps {
  members: Member[];
  maxVisible?: number;
  size?: 'sm' | 'lg';
}

export function AvatarStack({ members, maxVisible = 3, size = 'sm' }: AvatarStackProps) {
  const visible = members.slice(0, maxVisible);
  const overflow = members.length - visible.length;
  const dimClass = size === 'lg' ? 'h-[38px] w-[38px]' : 'h-[24px] w-[24px]';
  const overlapClass = size === 'lg' ? '-ml-[8px] first:ml-0' : '-ml-[5px] first:ml-0';

  if (members.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center">
      {visible.map((member) => {
        const src = resolveFigmaAsset(member.avatarPath);
        return (
          <div
            key={member.id}
            title={member.name}
            className={`${dimClass} ${overlapClass} relative shrink-0 overflow-hidden rounded-full border border-white bg-[#F5F5F5] flex items-center justify-center text-[10px] font-semibold text-[#5030E5]`}
          >
            {src ? (
              <img src={src} alt={member.name} className="h-full w-full object-cover" />
            ) : (
              <span>{getInitials(member.name)}</span>
            )}
          </div>
        );
      })}
      {overflow > 0 && (
        <div
          className={`${dimClass} ${overlapClass} relative flex shrink-0 items-center justify-center rounded-full border border-white bg-[#F4D7DA] text-[13px] font-medium text-[#D25B68]`}
          title={`${overflow} more members`}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}
