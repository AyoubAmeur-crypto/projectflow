SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

CREATE TABLE IF NOT EXISTS projects (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  color VARCHAR(7) NOT NULL DEFAULT '#5030E5',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS members (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  avatar_path VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_members_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_members (
  project_id INT NOT NULL,
  member_id INT NOT NULL,
  PRIMARY KEY (project_id, member_id),
  KEY idx_project_members_member_id (member_id),
  CONSTRAINT fk_project_members_project
    FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
  CONSTRAINT fk_project_members_member
    FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tasks (
  id INT NOT NULL AUTO_INCREMENT,
  project_id INT NOT NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  status ENUM('TODO', 'IN_PROGRESS', 'DONE') NOT NULL DEFAULT 'TODO',
  priority ENUM('LOW', 'MEDIUM', 'HIGH') NOT NULL DEFAULT 'MEDIUM',
  position INT NOT NULL DEFAULT 0,
  due_date DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_tasks_project_status_position (project_id, status, position),
  CONSTRAINT chk_tasks_position_nonnegative CHECK (position >= 0),
  CONSTRAINT fk_tasks_project
    FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS task_assignees (
  task_id INT NOT NULL,
  member_id INT NOT NULL,
  PRIMARY KEY (task_id, member_id),
  KEY idx_task_assignees_member_id (member_id),
  CONSTRAINT fk_task_assignees_task
    FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE,
  CONSTRAINT fk_task_assignees_member
    FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS comments (
  id INT NOT NULL AUTO_INCREMENT,
  task_id INT NOT NULL,
  member_id INT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_comments_task_created (task_id, created_at),
  KEY idx_comments_member_id (member_id),
  CONSTRAINT fk_comments_task
    FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE,
  CONSTRAINT fk_comments_member
    FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS attachments (
  id INT NOT NULL AUTO_INCREMENT,
  task_id INT NOT NULL,
  filename VARCHAR(255) NOT NULL,
  local_asset_path VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_attachments_task_id (task_id),
  CONSTRAINT fk_attachments_task
    FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed workspace members
INSERT INTO members (id, name, email, avatar_path) VALUES
  (1, 'Anima Agrawal', 'anima.agrawal@projectflow.dev', '/assets/figma/avatar-invite-1.png'),
  (2, 'Liam Carter', 'liam.carter@projectflow.dev', '/assets/figma/avatar-invite-2.png'),
  (3, 'Maya Lin', 'maya.lin@projectflow.dev', '/assets/figma/avatar-invite-3.png'),
  (4, 'Noah Patel', 'noah.patel@projectflow.dev', '/assets/figma/avatar-invite-4.png'),
  (5, 'Sofia Rossi', 'sofia.rossi@projectflow.dev', '/assets/figma/avatar-ellipse15.png'),
  (6, 'Lucas Moreau', 'lucas.moreau@projectflow.dev', '/assets/figma/avatar-ellipse16.png');

-- Seed projects matching Figma sidebar
INSERT INTO projects (id, name, description, color) VALUES
  (1, 'Mobile App', 'Cross-platform iOS and Android product delivery board', '#7AC555'),
  (2, 'Website Redesign', 'Marketing website refresh, responsive landing pages, and brand assets', '#FFA500'),
  (3, 'Design System', 'Shared tokens, typography, color system, and Figma-to-code primitives', '#E4CCFD'),
  (4, 'Wireframes', 'Early user flows, low-fidelity screens, and usability validation', '#76A5EA');

-- Seed project membership
INSERT INTO project_members (project_id, member_id) VALUES
  (1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6),
  (2, 1), (2, 2), (2, 3), (2, 5),
  (3, 1), (3, 3), (3, 4), (3, 6),
  (4, 1), (4, 2), (4, 4), (4, 5);

-- Seed tasks (Mobile App matches Figma reference cards; other projects have real boards)
INSERT INTO tasks (id, project_id, title, description, status, priority, position, due_date) VALUES
  (1, 1, 'Brainstorming', 'Brainstorming brings team members'' diverse experience into play.', 'TODO', 'LOW', 0, CURDATE()),
  (2, 1, 'Research', 'User research helps you to create an optimal product for users.', 'TODO', 'HIGH', 1, DATE_ADD(CURDATE(), INTERVAL 2 DAY)),
  (3, 1, 'Wireframes', 'Low fidelity wireframes include the most basic content and visuals.', 'TODO', 'HIGH', 2, DATE_ADD(CURDATE(), INTERVAL 4 DAY)),
  (4, 1, 'Onboarding Illustrations', 'Create floral and friendly editorial illustrations for the mobile onboarding walkthrough.', 'IN_PROGRESS', 'LOW', 0, CURDATE()),
  (5, 1, 'Moodboard', 'Collect minimalist interior and color inspiration for the visual direction.', 'IN_PROGRESS', 'LOW', 1, DATE_ADD(CURDATE(), INTERVAL 3 DAY)),
  (6, 1, 'Mobile App Design', 'High-fidelity Plant Care mobile screens exported from Figma and reviewed.', 'DONE', 'MEDIUM', 0, DATE_SUB(CURDATE(), INTERVAL 1 DAY)),
  (7, 1, 'Design System', 'It just needs to adapt the UI from what you did before.', 'DONE', 'LOW', 1, DATE_SUB(CURDATE(), INTERVAL 2 DAY)),

  (8, 2, 'Hero Section Copy', 'Refine hero headline, CTA hierarchy, and responsive typography for the landing page.', 'TODO', 'HIGH', 0, CURDATE()),
  (9, 2, 'Pricing Comparison Table', 'Structure clear plan tiers and mobile stacked cards for self-serve teams.', 'IN_PROGRESS', 'MEDIUM', 0, DATE_ADD(CURDATE(), INTERVAL 2 DAY)),
  (10, 2, 'Performance Audit', 'Optimize Largest Contentful Paint and image compression across marketing routes.', 'DONE', 'LOW', 0, DATE_SUB(CURDATE(), INTERVAL 1 DAY)),

  (11, 3, 'Color & Spacing Tokens', 'Publish CSS custom properties and Tailwind theme mapping for Inter and #5030E5.', 'TODO', 'MEDIUM', 0, DATE_ADD(CURDATE(), INTERVAL 1 DAY)),
  (12, 3, 'Dialog & Badge Primitives', 'Build accessible keyboard-navigable modal dialogs and priority status chips.', 'IN_PROGRESS', 'HIGH', 0, CURDATE()),
  (13, 3, 'Icon Asset Export', 'Bundle all Vuesax SVG icons locally with consistent viewBox dimensions.', 'DONE', 'LOW', 0, DATE_SUB(CURDATE(), INTERVAL 3 DAY)),

  (14, 4, 'Checkout Flow Sketch', 'Map happy-path and validation error states for team seat upgrades.', 'TODO', 'HIGH', 0, DATE_ADD(CURDATE(), INTERVAL 2 DAY)),
  (15, 4, 'Mobile Drawer Navigation', 'Validate collapsible project navigation drawer on 390px viewports.', 'IN_PROGRESS', 'MEDIUM', 0, CURDATE()),
  (16, 4, 'Empty Board States', 'Design helpful guidance and quick-create CTAs for newly created projects.', 'DONE', 'LOW', 0, DATE_SUB(CURDATE(), INTERVAL 1 DAY));

-- Seed task assignees (all belong to their task's project)
INSERT INTO task_assignees (task_id, member_id) VALUES
  (1, 1), (1, 2), (1, 5),
  (2, 3), (2, 4),
  (3, 1), (3, 3), (3, 6),
  (4, 5), (4, 2), (4, 1),
  (5, 5),
  (6, 2), (6, 4),
  (7, 1), (7, 3), (7, 6),
  (8, 1), (8, 2),
  (9, 3), (9, 5),
  (10, 1),
  (11, 1), (11, 4),
  (12, 3), (12, 6),
  (13, 1),
  (14, 2), (14, 4),
  (15, 1), (15, 5),
  (16, 2);

-- Seed task comments
INSERT INTO comments (task_id, member_id, body) VALUES
  (1, 1, 'Captured initial workshop notes from engineering and design leads.'),
  (1, 2, 'Grouped top 5 user pain points into onboarding and navigation themes.'),
  (2, 3, 'Completed 6 moderated interviews with mobile product managers.'),
  (2, 4, 'Synthesized findings into priority personas and task frequency matrix.'),
  (3, 1, 'Updated low-fidelity Kanban card density based on team review.'),
  (4, 5, 'Uploaded the floral illustration study for feedback.'),
  (4, 2, 'Palette matches the soft teal and coral accents nicely.'),
  (5, 5, 'Added two minimalist lighting references for card contrast.'),
  (6, 2, 'All three core Plant Care screens signed off by stakeholders.'),
  (7, 6, 'Aligned button radii and status chip colors with the updated token spec.'),
  (8, 1, 'Drafted three headline variants for A/B testing.'),
  (12, 3, 'Verified Escape-key closing and focus trap behavior.');

-- Seed task attachments pointing to local Figma assets
INSERT INTO attachments (task_id, filename, local_asset_path) VALUES
  (2, 'user-research-summary.pdf', NULL),
  (4, 'onboarding-floral-illustration.png', '/assets/figma/card-onboarding.png'),
  (5, 'moodboard-studio-plant.png', '/assets/figma/card-moodboard-1.png'),
  (5, 'moodboard-workspace.png', '/assets/figma/card-moodboard-2.png'),
  (6, 'mobile-app-design-shots.png', '/assets/figma/card-mobile-app-design.png'),
  (12, 'dialog-spec.png', NULL);
