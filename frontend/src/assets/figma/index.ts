import avatarEllipse12 from './avatar-ellipse12.png';
import avatarEllipse13 from './avatar-ellipse13.png';
import avatarEllipse15 from './avatar-ellipse15.png';
import avatarEllipse16 from './avatar-ellipse16.png';
import avatarEllipse17 from './avatar-ellipse17.png';
import avatarEllipse19 from './avatar-ellipse19.png';
import avatarEllipse26 from './avatar-ellipse26.png';
import avatarEllipse27 from './avatar-ellipse27.png';
import avatarInvite1 from './avatar-invite-1.png';
import avatarInvite2 from './avatar-invite-2.png';
import avatarInvite3 from './avatar-invite-3.png';
import avatarInvite4 from './avatar-invite-4.png';
import avatarInviteMoreBg from './avatar-invite-more-bg.svg';

import cardMobileAppDesign from './card-mobile-app-design.png';
import cardMoodboard1 from './card-moodboard-1.png';
import cardMoodboard2 from './card-moodboard-2.png';
import cardOnboarding from './card-onboarding.png';

import dividerVerticalSm from './divider-vertical-sm.svg';
import dotTodo from './dot-todo.svg';
import iconAddSquareBulk from './icon-add-square-bulk.svg';
import iconAddSquare from './icon-add-square.svg';
import iconArrowDownLg from './icon-arrow-down-lg.svg';
import iconArrowDownSm from './icon-arrow-down-sm.svg';
import iconBoardView from './icon-board-view.svg';
import iconCollapseArrowLeft from './icon-collapse-arrow-left.svg';
import iconEditSquare from './icon-edit-square.svg';
import iconFilter from './icon-filter.svg';
import iconFolderCount from './icon-folder-count.svg';
import iconFolderInner from './icon-folder-inner.svg';
import iconHeaderCalendar from './icon-header-calendar.svg';
import iconInviteAdd from './icon-invite-add.svg';
import iconLampOn from './icon-lamp-on.svg';
import iconLinkSquare from './icon-link-square.svg';
import iconLink from './icon-link.svg';
import iconLogoColorfilter from './icon-logo-colorfilter.svg';
import iconMenuBottom from './icon-menu-bottom.svg';
import iconMenuTop from './icon-menu-top.svg';
import iconMenuView from './icon-menu-view.svg';
import iconMessageCount from './icon-message-count.svg';
import iconMessageQuestion from './icon-message-question.svg';
import iconNavHome from './icon-nav-home.svg';
import iconNavMembers from './icon-nav-members.svg';
import iconNavMessages from './icon-nav-messages.svg';
import iconNavSettings from './icon-nav-settings.svg';
import iconNavTasks from './icon-nav-tasks.svg';
import iconNotificationDot from './icon-notification-dot.svg';
import iconNotification from './icon-notification.svg';
import iconSearch from './icon-search.svg';
import iconShareUsers from './icon-share-users.svg';
import iconTodayCalendar from './icon-today-calendar.svg';
import thoughtsCardUnion from './thoughts-card-union.svg';
import thoughtsLampGlow from './thoughts-lamp-glow.svg';

export const figmaAssets = {
  avatarEllipse12,
  avatarEllipse13,
  avatarEllipse15,
  avatarEllipse16,
  avatarEllipse17,
  avatarEllipse19,
  avatarEllipse26,
  avatarEllipse27,
  avatarInvite1,
  avatarInvite2,
  avatarInvite3,
  avatarInvite4,
  avatarInviteMoreBg,
  cardMobileAppDesign,
  cardMoodboard1,
  cardMoodboard2,
  cardOnboarding,
  dividerVerticalSm,
  dotTodo,
  iconAddSquareBulk,
  iconAddSquare,
  iconArrowDownLg,
  iconArrowDownSm,
  iconBoardView,
  iconCollapseArrowLeft,
  iconEditSquare,
  iconFilter,
  iconFolderCount,
  iconFolderInner,
  iconHeaderCalendar,
  iconInviteAdd,
  iconLampOn,
  iconLinkSquare,
  iconLink,
  iconLogoColorfilter,
  iconMenuBottom,
  iconMenuTop,
  iconMenuView,
  iconMessageCount,
  iconMessageQuestion,
  iconNavHome,
  iconNavMembers,
  iconNavMessages,
  iconNavSettings,
  iconNavTasks,
  iconNotificationDot,
  iconNotification,
  iconSearch,
  iconShareUsers,
  iconTodayCalendar,
  thoughtsCardUnion,
  thoughtsLampGlow,
} as const;

const assetPathMap: Record<string, string> = {
  '/assets/figma/avatar-ellipse12.png': avatarEllipse12,
  '/assets/figma/avatar-ellipse13.png': avatarEllipse13,
  '/assets/figma/avatar-ellipse15.png': avatarEllipse15,
  '/assets/figma/avatar-ellipse16.png': avatarEllipse16,
  '/assets/figma/avatar-ellipse17.png': avatarEllipse17,
  '/assets/figma/avatar-ellipse19.png': avatarEllipse19,
  '/assets/figma/avatar-ellipse26.png': avatarEllipse26,
  '/assets/figma/avatar-ellipse27.png': avatarEllipse27,
  '/assets/figma/avatar-invite-1.png': avatarInvite1,
  '/assets/figma/avatar-invite-2.png': avatarInvite2,
  '/assets/figma/avatar-invite-3.png': avatarInvite3,
  '/assets/figma/avatar-invite-4.png': avatarInvite4,
  '/assets/figma/card-mobile-app-design.png': cardMobileAppDesign,
  '/assets/figma/card-moodboard-1.png': cardMoodboard1,
  '/assets/figma/card-moodboard-2.png': cardMoodboard2,
  '/assets/figma/card-onboarding.png': cardOnboarding,
};

export function resolveFigmaAsset(path: string | null | undefined): string | null {
  if (!path) return null;
  return assetPathMap[path] ?? path;
}
