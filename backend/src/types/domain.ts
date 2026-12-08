export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface ProjectDto {
  id: number;
  name: string;
  description: string;
  color: string;
  taskCount: number;
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface MemberDto {
  id: number;
  name: string;
  email: string;
  avatarPath: string | null;
  createdAt: string;
}

export interface AttachmentDto {
  id: number;
  taskId: number;
  filename: string;
  localAssetPath: string | null;
  createdAt: string;
}

export interface TaskDto {
  id: number;
  projectId: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  position: number;
  dueDate: string | null;
  assignees: MemberDto[];
  commentCount: number;
  attachmentCount: number;
  attachments: AttachmentDto[];
  createdAt: string;
  updatedAt: string;
}

export interface CommentDto {
  id: number;
  taskId: number;
  memberId: number;
  body: string;
  createdAt: string;
  member: {
    id: number;
    name: string;
    avatarPath: string | null;
  };
}
