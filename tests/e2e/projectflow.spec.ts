import { expect, test } from '@playwright/test';

test.describe('ProjectFlow E2E against Docker Compose stack', () => {
  test('renders seeded Figma-faithful dashboard at desktop and mobile viewports and captures screenshots', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 976 });
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Mobile App', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Brainstorming', exact: true })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Onboarding Illustrations', exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Mobile App Design', exact: true }),
    ).toBeVisible();

    await expect(page.getByTestId('column-count-TODO')).toHaveText('3');
    await expect(page.getByTestId('column-count-IN_PROGRESS')).toHaveText('2');
    await expect(page.getByTestId('column-count-DONE')).toHaveText('2');
    await expect(page.getByRole('button', { name: 'Switch active workspace demo profile' })).toHaveCount(0);

    // Verify all rendered images loaded properly
    const imageCheck = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.map((img) => ({
        src: img.getAttribute('src'),
        complete: img.complete,
        naturalWidth: img.naturalWidth,
      }));
    });
    for (const img of imageCheck) {
      expect(img.complete).toBe(true);
      expect(img.naturalWidth).toBeGreaterThan(0);
    }

    await page.screenshot({ path: '../../docs/screenshots/app-desktop.png', fullPage: false });

    await page.setViewportSize({ width: 1536, height: 690 });
    const progressColumn = page.getByTestId('kanban-column-IN_PROGRESS');
    const columnTop = await progressColumn.evaluate((element) => element.getBoundingClientRect().top);
    const secondCardBottom = await progressColumn.locator('article').nth(1)
      .evaluate((element) => element.getBoundingClientRect().bottom);
    expect(columnTop).toBeLessThan(215);
    expect(secondCardBottom).toBeLessThan(690);

    // Mobile viewport check
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeVisible();
    await page.screenshot({ path: '../../docs/screenshots/app-mobile.png', fullPage: false });
  });

  test('supports task creation, drag-and-drop and menu move persistence across reload, search/filter, comments, and deletion', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 976 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Mobile App', exact: true })).toBeVisible();

    let taskId: number | undefined;
    try {
      // 1. Create a task in To Do
      const uniqueTitle = `E2E Persistence Task ${Date.now()}`;
      await page.getByRole('button', { name: 'Add task to To Do' }).click();
      await page.getByRole('textbox', { name: 'Title', exact: true }).fill(uniqueTitle);
      await page
        .getByRole('textbox', { name: 'Description', exact: true })
        .fill('Verifies end-to-end MySQL persistence');
      await page.getByLabel('Priority').selectOption('HIGH');
      const today = await page.evaluate(() => {
        const date = new Date();
        return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
      });
      await page.getByLabel('Due Date').fill(today);
      const created = page.waitForResponse(
        (response) => response.request().method() === 'POST' && /\/api\/projects\/\d+\/tasks$/.test(response.url()) && response.status() === 201,
      );
      await page.getByRole('button', { name: 'Create Task' }).click();
      taskId = (await (await created).json()).data.id;

      await expect(page.getByRole('heading', { name: uniqueTitle, exact: true })).toBeVisible();
      await expect(page.getByTestId('column-count-TODO')).toHaveText('4');

      // Reorder within To Do with the keyboard and verify the saved position.
      const card = page.locator('article', { hasText: uniqueTitle });
      const dragHandle = card.getByRole('button', { name: `Drag task ${uniqueTitle}` });
      await dragHandle.press('Space');
      await dragHandle.press('ArrowUp');
      const reordered = page.waitForResponse(
        (response) => response.request().method() === 'PATCH' && response.url().endsWith(`/api/tasks/${taskId}/move`),
      );
      await dragHandle.press('Space');
      expect((await reordered).ok()).toBe(true);
      await page.reload();
      const todoCards = page.getByTestId('kanban-column-TODO').locator('article');
      await expect(todoCards.nth(2)).toContainText(uniqueTitle);

      // 2. Pointer drag-and-drop from To Do to Done column + reload verification
      const doneColumn = page.getByTestId('kanban-column-DONE');
      await card.scrollIntoViewIfNeeded();
      const handleBox = await dragHandle.boundingBox();
      const doneBox = await doneColumn.boundingBox();
      const doneCards = doneColumn.locator('article[data-testid]');
      const firstDoneCard = doneCards.nth(0);
      const secondDoneCard = doneCards.nth(1);
      const firstTarget = (await firstDoneCard.getAttribute('data-testid'))?.replace('task-card-', 'task-');
      const secondTarget = (await secondDoneCard.getAttribute('data-testid'))?.replace('task-card-', 'task-');
      const firstDoneBox = await firstDoneCard.boundingBox();
      const secondDoneBox = await secondDoneCard.boundingBox();
      if (!handleBox || !doneBox || !firstDoneBox || !secondDoneBox) {
        throw new Error('Could not locate bounding boxes for drag-and-drop');
      }

      const handleX = handleBox.x + handleBox.width / 2;
      const handleY = handleBox.y + handleBox.height / 2;
      await page.mouse.move(handleX, handleY);
      await page.mouse.down();
      await page.mouse.move(handleX + 12, handleY, { steps: 5 });
      const doneX = doneBox.x + doneBox.width / 2;
      const preview = doneColumn.getByTestId('drop-preview-DONE');
      await page.mouse.move(doneX, secondDoneBox.y + secondDoneBox.height * 0.75, { steps: 15 });
      await expect(preview).toHaveAttribute('data-drop-before', 'column-DONE');
      await expect(preview).toContainText(uniqueTitle);
      await expect(doneCards).toHaveCount(2);
      await page.mouse.move(doneBox.x - 5, secondDoneBox.y);
      await expect(preview).toHaveCount(0);
      await page.mouse.move(doneX, firstDoneBox.y + firstDoneBox.height * 0.25);
      await expect(preview).toHaveAttribute('data-drop-before', firstTarget!);
      const shiftedSecondBox = await secondDoneCard.boundingBox();
      expect(shiftedSecondBox!.y).toBeGreaterThan(secondDoneBox.y);
      await page.mouse.move(doneX, shiftedSecondBox!.y + shiftedSecondBox!.height * 0.25);
      await expect(preview).toHaveAttribute('data-drop-before', secondTarget!);
      const previewBox = await preview.boundingBox();
      await page.mouse.move(doneX, previewBox!.y + previewBox!.height / 2);
      await expect(preview).toHaveAttribute('data-drop-before', secondTarget!);
      const previewOffset = await preview.evaluate((element) =>
        element.getBoundingClientRect().top - element.closest('section')!.getBoundingClientRect().top,
      );
      await page.mouse.up();

      await expect(page.getByTestId('column-count-DONE')).toHaveText('3');
      await expect(page.getByTestId('column-count-TODO')).toHaveText('3');
      const placedCard = doneCards.nth(1);
      await expect(placedCard).toContainText(uniqueTitle);
      await expect.poll(async () => {
        const placedOffset = await placedCard.evaluate((element) =>
          element.getBoundingClientRect().top - element.closest('section')!.getBoundingClientRect().top,
        );
        return Math.abs(placedOffset - previewOffset);
      }).toBeLessThanOrEqual(2);

      await page.reload();
      await expect(page.getByTestId('column-count-DONE')).toHaveText('3');
      await expect(doneColumn.locator('article').nth(1)).toContainText(uniqueTitle);

      // 3. Keyboard/menu move to On Progress + reload check
      await page.getByRole('button', { name: `Actions for task ${uniqueTitle}`, exact: true }).click();
      await page.getByRole('menuitem', { name: 'Move to On Progress' }).click();

      await expect(page.getByTestId('column-count-IN_PROGRESS')).toHaveText('3');
      await expect(page.getByTestId('column-count-DONE')).toHaveText('2');

      await page.reload();
      const inProgressCol = page.getByTestId('kanban-column-IN_PROGRESS');
      await expect(
        inProgressCol.getByRole('heading', { name: uniqueTitle, exact: true }),
      ).toBeVisible();

      // 4. Open details, add comment, edit task
      await inProgressCol.getByRole('heading', { name: uniqueTitle, exact: true }).click();
      await page.getByLabel('Write a comment').fill('Verified from Playwright E2E');
      await page.getByRole('button', { name: 'Send' }).click();
      await expect(page.getByText('Verified from Playwright E2E')).toBeVisible();

      await page.getByRole('button', { name: 'Edit Task' }).click();
      const updatedTitle = `${uniqueTitle} Edited`;
      await page.getByRole('textbox', { name: 'Title', exact: true }).fill(updatedTitle);
      await page.getByRole('button', { name: 'Save Changes' }).click();
      await expect(page.getByRole('heading', { name: updatedTitle, exact: true })).toBeVisible();

      // 5. Search filter check
      const searchInput = page.getByLabel('Search tasks by title or description');
      await searchInput.fill(updatedTitle);
      await expect(page.getByRole('heading', { name: updatedTitle, exact: true })).toBeVisible();
      await expect(page.getByTestId('column-count-TODO')).toHaveText('0');
      await searchInput.fill('');
      await expect(page.getByTestId('column-count-TODO')).toHaveText('3');

      // 6. Today filter toggle
      await page.getByRole('button', { name: 'Today', exact: true }).click();
      await expect(page.getByRole('heading', { name: updatedTitle, exact: true })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Research', exact: true })).toHaveCount(0);
      await page.getByRole('button', { name: 'Clear filters' }).click();

      // 7. Clean up created task via menu delete
      await page.getByRole('button', { name: `Actions for task ${updatedTitle}`, exact: true }).click();
      await page.getByRole('menuitem', { name: 'Delete Task' }).click();
      await expect(page.getByRole('heading', { name: updatedTitle, exact: true })).toHaveCount(0);
      await expect(page.getByTestId('column-count-IN_PROGRESS')).toHaveText('2');
    } finally {
      if (taskId !== undefined) {
        const cleanup = await page.request.delete(`/api/tasks/${taskId}`);
        expect([204, 404]).toContain(cleanup.status());
      }
    }
  });

  test('supports project create, switch, and delete with sidebar update', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 976 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Mobile App', exact: true })).toBeVisible();

    const projectName = `QA Project ${Date.now()}`;
    await page.getByRole('button', { name: 'Create new project' }).click();
    await page.getByRole('textbox', { name: 'Project Name', exact: true }).fill(projectName);
    await page
      .getByRole('textbox', { name: 'Description', exact: true })
      .fill('Temporary E2E project');
    await page.getByRole('button', { name: 'Create Project' }).click();

    await expect(page.getByRole('heading', { name: projectName, exact: true })).toBeVisible();
    await expect(page.getByTestId('column-count-TODO')).toHaveText('0');

    // Delete the temporary project cleanly
    await page.getByRole('button', { name: `Project actions for ${projectName}` }).click();
    await page.getByRole('menuitem', { name: 'Delete Project' }).click();
    await page.getByRole('button', { name: 'Delete Project' }).click();

    await expect(page.getByRole('heading', { name: 'Mobile App', exact: true })).toBeVisible();
  });
});
