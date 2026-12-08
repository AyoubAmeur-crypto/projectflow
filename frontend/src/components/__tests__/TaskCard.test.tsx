import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Task } from '../../types/api';
import { TaskCard } from '../board/TaskCard';

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 1,
    projectId: 1,
    title: 'Brainstorming',
    description: "Brainstorming brings team members' diverse experience into play.",
    status: 'TODO',
    priority: 'LOW',
    position: 0,
    dueDate: '2026-12-08',
    assignees: [
      {
        id: 1,
        name: 'Anima Agrawal',
        email: 'anima@projectflow.dev',
        avatarPath: '/assets/figma/avatar-invite-1.png',
        createdAt: '2026-12-08T19:00:00.000Z',
      },
    ],
    commentCount: 2,
    attachmentCount: 0,
    attachments: [],
    createdAt: '2026-12-08T19:00:00.000Z',
    updatedAt: '2026-12-08T19:00:00.000Z',
    ...overrides,
  };
}

describe('TaskCard', () => {
  it('renders task title, priority badge, comment count, and file count', () => {
    const onOpenDetails = vi.fn();
    render(
      <TaskCard
        task={makeTask()}
        onOpenDetails={onOpenDetails}
        onEditTask={vi.fn()}
        onMoveStatus={vi.fn()}
        onDeleteTask={vi.fn()}
      />,
    );

    expect(screen.getByText('Brainstorming')).toBeInTheDocument();
    expect(screen.getByText('Low')).toBeInTheDocument();
    expect(screen.getByText('2 comments')).toBeInTheDocument();
    expect(screen.getByText('0 files')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Brainstorming'));
    expect(onOpenDetails).toHaveBeenCalledTimes(1);
  });

  it('renders Completed badge when status is DONE', () => {
    render(
      <TaskCard
        task={makeTask({ status: 'DONE', priority: 'HIGH' })}
        onOpenDetails={vi.fn()}
        onEditTask={vi.fn()}
        onMoveStatus={vi.fn()}
        onDeleteTask={vi.fn()}
      />,
    );

    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.queryByText('High')).not.toBeInTheDocument();
  });
});
