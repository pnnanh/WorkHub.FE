import { vi } from 'vitest';
import { Button } from '../Button';
import { render, screen, userEvent } from '@/test/test-utils';

describe('Button', () => {
  it('renders provided text and calls click handler', async () => {
    const handleClick = vi.fn();

    render(
      <Button onClick={handleClick} variant="secondary">
        Save Changes
      </Button>
    );

    const button = screen.getByRole('button', { name: /save changes/i });
    expect(button).toHaveClass('bg-slate-100');

    await userEvent.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('disables interaction and displays loader when isLoading', async () => {
    const handleClick = vi.fn();

    render(
      <Button isLoading onClick={handleClick}>
        Uploading
      </Button>
    );

    const button = screen.getByRole('button', { name: /uploading/i });
    expect(button).toBeDisabled();
    expect(button.querySelector('.animate-spin')).toBeInTheDocument();

    await userEvent.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });
});
