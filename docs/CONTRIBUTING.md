# 🤝 Contributing to WorkHub Frontend

Guidelines for contributing to the WorkHub Frontend project.

**Last Updated:** March 2026

---

## 📋 Table of Contents

1. [Getting Started](#getting-started)
2. [Git Workflow](#git-workflow)
3. [Pull Request Process](#pull-request-process)
4. [Code Review Guidelines](#code-review-guidelines)
5. [Coding Standards](#coding-standards)

---

## 🚀 Getting Started

### Prerequisites

Before contributing:

1. **Read the documentation:**
   - [Getting Started](GETTING_STARTED.md)
   - [Architecture](ARCHITECTURE.md)
   - [Development Guide](DEVELOPMENT_GUIDE.md)

2. **Set up your environment:**
   ```bash
   # Clone repository
   git clone https://github.com/workhub-org/workhub-fe.git
   cd workhub-fe
   
   # Install dependencies
   npm install
   
   # Start dev server
   npm run dev
   ```

3. **Join the team communication channel**
   - Ask questions
   - Get help with setup
   - Discuss features

### Ways to Contribute

- 🐛 **Bug fixes** - Fix reported issues
- ✨ **New features** - Implement new functionality
- 📝 **Documentation** - Improve or add docs
- 🎨 **UI/UX improvements** - Enhance user experience
- ✅ **Tests** - Add or improve test coverage
- ♻️ **Refactoring** - Improve code quality

---

## 🌿 Git Workflow

### Branch Strategy

We use **Git Flow** with the following branches:

```
main          - Production-ready code
develop       - Integration branch for features
feature/*     - New features
fix/*         - Bug fixes
hotfix/*      - Critical production fixes
release/*     - Release preparation
```

### Creating a Branch

```bash
# Start from latest develop
git checkout develop
git pull origin develop

# Create feature branch
git checkout -b feature/add-task-filters

# Branch naming conventions:
feature/description    # New feature
fix/description        # Bug fix  
hotfix/description     # Critical fix
refactor/description   # Code refactor
docs/description       # Documentation
test/description       # Tests
```

**Branch naming best practices:**
- Use lowercase with hyphens
- Be descriptive but concise
- Include ticket/issue number if applicable
  - `feature/WH-123-add-task-filters`

### Committing Changes

**Commit message format:**
```
type(scope): brief description

Optional longer description explaining the change.

Refs: #issue-number
```

**Types:**
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation changes
- `style` - Code style changes (formatting)
- `refactor` - Code refactoring
- `test` - Adding or updating tests
- `chore` - Maintenance tasks

**Examples:**
```bash
git commit -m "feat(tasks): add priority filter to task list"
git commit -m "fix(auth): resolve token refresh loop issue"
git commit -m "docs(readme): update installation instructions"
git commit -m "refactor(api): extract common error handling logic"
```

**Commit best practices:**
- Make small, focused commits
- Write clear, descriptive messages
- Use present tense ("add" not "added")
- Reference related issues

### Keeping Branch Updated

```bash
# Regularly sync with develop
git checkout develop
git pull origin develop

git checkout feature/your-branch
git rebase develop

# Resolve conflicts if any
# Then force-push (if already pushed)
git push origin feature/your-branch --force-with-lease
```

---

## 📥 Pull Request Process

### Before Creating PR

**Checklist:**
- [ ] Code follows style guide
- [ ] All tests pass: `npm test`
- [ ] No type errors: `npm run type-check`
- [ ] No lint errors: `npm run lint`
- [ ] Code formatted: `npm run format`
- [ ] Branch up to date with develop
- [ ] Commits are clean and descriptive
- [ ] No debug code or console.logs
- [ ] Documentation updated (if needed)

### Creating Pull Request

1. **Push your branch:**
   ```bash
   git push origin feature/your-branch
   ```

2. **Open PR on GitHub/GitLab**

3. **Fill out PR template:**

```markdown
## Description
Brief description of changes.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issue
Fixes #123

## Changes Made
- Added task filter component
- Updated API integration
- Added tests

## Screenshots (if UI changes)
[Attach screenshots]

## Testing Steps
1. Navigate to tasks page
2. Select filter dropdown
3. Verify tasks are filtered correctly

## Checklist
- [ ] Tests pass
- [ ] No TypeScript errors
- [ ] Code follows style guide
- [ ] Documentation updated
```

### PR Title Format

```
type(scope): Brief description (#issue-number)
```

Examples:
```
feat(tasks): Add priority filter (#123)
fix(auth): Resolve token refresh issue (#456)
docs(readme): Update setup instructions (#789)
```

### Draft PRs

Use draft PRs for:
- Work in progress
- Getting early feedback
- Design discussions

```bash
# Create draft PR
gh pr create --draft --title "WIP: Add task filters"
```

### PR Size Guidelines

**Ideal PR:**
- < 400 lines changed
- Single concern/feature
- Easy to review

**Large PRs:**
- Break into smaller PRs if possible
- Provide detailed description
- May take longer to review

---

## 👀 Code Review Guidelines

### For Authors

**When submitting PR:**
- Provide context and reasoning
- Link related issues/PRs
- Highlight areas needing attention
- Add screenshots for UI changes
- Be responsive to feedback

**Responding to feedback:**
- Don't take it personally
- Ask questions if unclear
- Make requested changes promptly
- Thank reviewers for their time
- Mark conversations as resolved

### For Reviewers

**What to look for:**

**1. Functionality**
- Does it work as intended?
- Are edge cases handled?
- Are there any bugs?

**2. Code Quality**
- Is code readable and maintainable?
- Are naming conventions followed?
- Is code DRY (Don't Repeat Yourself)?
- Are there any code smells?

**3. Tests**
- Are there adequate tests?
- Do tests cover edge cases?
- Are tests meaningful?

**4. Performance**
- Are there performance concerns?
- Unnecessary re-renders?
- Heavy computations?

**5. Security**
- Any security vulnerabilities?
- Sensitive data exposed?
- XSS risks?

**6. Accessibility**
- Proper ARIA attributes?
- Keyboard navigation?
- Screen reader friendly?

**Review checklist:**
```markdown
- [ ] Code follows style guide
- [ ] Logic is sound
- [ ] Tests are adequate
- [ ] No performance concerns
- [ ] Accessible
- [ ] Documentation updated
- [ ] No security issues
```

**Providing feedback:**

✅ **Good feedback:**
```
Suggestion: Consider extracting this logic into a custom hook 
for reusability.

Example:
const useTaskFilters = (tasks) => {
  // logic here
}
```

❌ **Bad feedback:**
```
This is wrong. Fix it.
```

**Types of comments:**
- **Blocking:** Must be fixed before merge
- **Non-blocking:** Suggestions for improvement
- **Question:** Asking for clarity

**Example:**
```
[BLOCKING] This will cause a memory leak. Please clean up 
the event listener in useEffect cleanup.

[SUGGESTION] Consider memoizing this calculation with useMemo.

[QUESTION] Why did you choose this approach over X?
```

### Approval Process

**Requirements for merge:**
- ✅ At least 1 approval (2 for major changes)
- ✅ All CI checks passing
- ✅ No unresolved blocking comments
- ✅ Up to date with target branch

---

## 💻 Coding Standards

### TypeScript

```typescript
// ✅ Good
interface User {
  id: string;
  name: string;
  email: string;
}

function getUser(id: string): Promise<User> {
  return api.get(`/users/${id}`);
}

// ❌ Bad
function getUser(id: any): any {
  return api.get(`/users/${id}`);
}
```

### React Components

```typescript
// ✅ Good - Small, focused component
interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
}

export function TaskCard({ task, onEdit }: TaskCardProps) {
  return (
    <Card>
      <h3>{task.title}</h3>
      <Button onClick={() => onEdit(task)}>Edit</Button>
    </Card>
  );
}

// ❌ Bad - Too large, multiple responsibilities
export function TaskCard({ task }: Props) {
  // 200 lines of complex logic and JSX
}
```

### File Organization

```
src/modules/tasks/
├── api/
│   └── tasks.api.ts
├── components/
│   ├── TaskCard.tsx
│   └── TaskList.tsx
├── hooks/
│   ├── useTasks.ts
│   └── useTaskMutations.ts
├── pages/
│   └── TasksPage.tsx
├── types/
│   └── task.types.ts
└── validators/
    └── task.validators.ts
```

### Testing Standards

```typescript
// ✅ Good - Descriptive test
describe('TaskCard', () => {
  it('renders task title and description', () => {
    const task = { id: '1', title: 'Test', description: 'Desc' };
    render(<TaskCard task={task} />);
    
    expect(screen.getByText('Test')).toBeInTheDocument();
    expect(screen.getByText('Desc')).toBeInTheDocument();
  });
  
  it('calls onEdit when edit button clicked', () => {
    const onEdit = vi.fn();
    const task = { id: '1', title: 'Test' };
    render(<TaskCard task={task} onEdit={onEdit} />);
    
    fireEvent.click(screen.getByText('Edit'));
    expect(onEdit).toHaveBeenCalledWith(task);
  });
});
```

### Documentation

**Document complex logic:**
```typescript
/**
 * Filters tasks based on multiple criteria and sorts by priority.
 * 
 * @param tasks - Array of tasks to filter
 * @param filters - Filter criteria (status, priority, assignee)
 * @returns Filtered and sorted tasks
 */
function filterTasks(tasks: Task[], filters: TaskFilters): Task[] {
  // Implementation
}
```

---

## ❌ Common Mistakes to Avoid

**1. Not updating dependencies:**
```bash
# Always keep branch updated
git pull origin develop
git rebase develop
```

**2. Large, unfocused PRs:**
- Break into smaller, focused PRs
- Each PR should have single purpose

**3. Skipping tests:**
- Always add tests for new features
- Update tests when fixing bugs

**4. Ignoring linter:**
```bash
# Fix before committing
npm run lint:fix
```

**5. Not asking for help:**
- Ask questions if stuck
- Request early feedback
- Use draft PRs for discussions

---

## 🎯 Quick Reference

**Before committing:**
```bash
npm run lint          # Check code quality
npm run type-check    # Check TypeScript
npm run test          # Run tests
npm run format        # Format code
```

**Creating PR:**
```bash
git checkout -b feature/my-feature
# Make changes
git add .
git commit -m "feat(module): description"
git push origin feature/my-feature
# Create PR on GitHub
```

**Resources:**
- [Development Guide](DEVELOPMENT_GUIDE.md)
- [Architecture](ARCHITECTURE.md)
- [Component Library](COMPONENT_LIBRARY.md)

---

## 📞 Getting Help

**Questions?**
- 💬 Team chat channel
- 📧 Email: dev@workhub.com
- 📖 Documentation: `/docs`

**Thank you for contributing! 🎉**
