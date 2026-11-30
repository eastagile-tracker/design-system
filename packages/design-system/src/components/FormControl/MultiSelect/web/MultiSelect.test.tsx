import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { screen, waitFor, within } from '@testing-library/react';
import { renderWithProvider } from '@/test-utils/render';
import * as Dialog from '@/components/Dialog/Dialog';
import { FormControl } from '@/components/FormControl/FormControl';
import { FormGroup } from '@/components/FormGroup/web/FormGroup';

const OPTIONS = [
  { value: 'tech', label: 'Technology' },
  { value: 'sports', label: 'Sports' },
  { value: 'music', label: 'Music', disabled: true },
];

describe('MultiSelect', () => {
  it('renders combobox trigger', () => {
    const { getByRole } = renderWithProvider(
      <FormControl.MultiSelect id="interests" options={OPTIONS} aria-label="Interests" />
    );

    expect(getByRole('combobox')).toBeInTheDocument();
  });

  it('marks the container filled only when something is selected', () => {
    const onChange = vi.fn();
    const { getByRole, rerender } = renderWithProvider(
      <FormControl.MultiSelect options={OPTIONS} value={['tech']} onChange={onChange} />
    );
    const container = () => getByRole('combobox').parentElement;
    expect(container()?.className).toMatch(/is-filled/);

    rerender(<FormControl.MultiSelect options={OPTIONS} value={null} onChange={onChange} />);
    expect(container()?.className).not.toMatch(/is-filled/);

    rerender(<FormControl.MultiSelect options={OPTIONS} value={[]} onChange={onChange} />);
    expect(container()?.className).not.toMatch(/is-filled/);
  });

  it('opens and closes the dropdown from trigger click', async () => {
    const user = userEvent.setup();
    const { getByRole, queryByRole } = renderWithProvider(
      <FormControl.MultiSelect id="interests" options={OPTIONS} aria-label="Interests" />
    );

    const trigger = getByRole('combobox');

    await user.click(trigger);
    expect(getByRole('listbox')).toBeInTheDocument();

    await user.click(trigger);
    expect(queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('keeps dropdown open while toggling options', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { getByRole, getByText } = renderWithProvider(
      <FormControl.MultiSelect
        id="interests"
        options={OPTIONS}
        onChange={onChange}
        aria-label="Interests"
      />
    );

    const trigger = getByRole('combobox');
    await user.click(trigger);

    await user.click(getByText('Technology'));
    expect(getByRole('listbox')).toBeInTheDocument();

    await user.click(getByText('Sports'));
    expect(getByRole('listbox')).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith(['tech', 'sports']);
  });

  it('toggles selected value off when clicked again', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { getByRole } = renderWithProvider(
      <FormControl.MultiSelect
        id="interests"
        options={OPTIONS}
        value={['tech']}
        onChange={onChange}
        aria-label="Interests"
      />
    );

    await user.click(getByRole('combobox'));
    await user.click(getByRole('option', { name: 'Technology' }));

    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('closes when clicking outside', async () => {
    const user = userEvent.setup();

    const { getByRole, getByText, queryByRole } = renderWithProvider(
      <>
        <FormControl.MultiSelect id="interests" options={OPTIONS} aria-label="Interests" />
        <button>Outside</button>
      </>
    );

    await user.click(getByRole('combobox'));
    await user.click(getByText('Outside'));

    expect(queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('does not toggle disabled option', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { getByRole, getByText } = renderWithProvider(
      <FormControl.MultiSelect
        id="interests"
        options={OPTIONS}
        onChange={onChange}
        aria-label="Interests"
      />
    );

    await user.click(getByRole('combobox'));
    await user.click(getByText('Music'));

    expect(onChange).not.toHaveBeenCalled();
  });

  it('uses FormGroup label and description aria wiring', async () => {
    const user = userEvent.setup();

    const { getByRole } = renderWithProvider(
      <FormGroup>
        <FormGroup.Label>Interests</FormGroup.Label>
        <FormGroup.Description>Select all that apply</FormGroup.Description>
        <FormControl.MultiSelect options={OPTIONS} />
      </FormGroup>
    );

    const trigger = getByRole('combobox');
    expect(trigger).toHaveAttribute('aria-labelledby');
    expect(trigger).toHaveAttribute('aria-describedby');

    await user.click(trigger);
    const listbox = getByRole('listbox');
    expect(listbox).toHaveAttribute('aria-multiselectable', 'true');
  });

  it('displays selected labels as comma-separated text', () => {
    const { getByRole } = renderWithProvider(
      <FormControl.MultiSelect
        id="interests"
        options={OPTIONS}
        value={['tech', 'sports']}
        aria-label="Interests"
      />
    );

    const trigger = getByRole('combobox');
    const valueText = within(trigger).getByText('Technology, Sports');
    expect(valueText).toBeInTheDocument();
  });

  it('treats value as initial selection when onChange is not provided', async () => {
    const user = userEvent.setup();

    const { getByRole } = renderWithProvider(
      <FormControl.MultiSelect
        id="interests"
        options={OPTIONS}
        value={['tech']}
        aria-label="Interests"
      />
    );

    await user.click(getByRole('combobox'));
    await user.click(getByRole('option', { name: 'Technology' }));

    expect(getByRole('combobox')).toHaveTextContent('Select options');
  });

  it('sets selected option as active descendant when ArrowDown is pressed on trigger', async () => {
    const user = userEvent.setup();

    const { getByRole } = renderWithProvider(
      <FormControl.MultiSelect
        id="interests"
        options={OPTIONS}
        value={['sports']}
        aria-label="Interests"
      />
    );

    const trigger = getByRole('combobox');
    trigger.focus();
    await user.keyboard('{ArrowDown}');

    const sportsOption = getByRole('option', { name: 'Sports' });

    await waitFor(() => {
      expect(trigger).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-activedescendant', sportsOption.id);
    });
  });

  it('sets first enabled option as active descendant when ArrowDown is pressed and nothing is selected', async () => {
    const user = userEvent.setup();

    const { getByRole } = renderWithProvider(
      <FormControl.MultiSelect id="interests" options={OPTIONS} aria-label="Interests" />
    );

    const trigger = getByRole('combobox');
    trigger.focus();
    await user.keyboard('{ArrowDown}');

    const technologyOption = getByRole('option', { name: 'Technology' });

    await waitFor(() => {
      expect(trigger).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-activedescendant', technologyOption.id);
    });
  });

  it('toggles active option with Enter after Arrow navigation', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { getByRole } = renderWithProvider(
      <FormControl.MultiSelect
        id="interests"
        options={OPTIONS}
        value={['tech']}
        onChange={onChange}
        aria-label="Interests"
      />
    );

    const trigger = getByRole('combobox');
    trigger.focus();
    await user.keyboard('{ArrowDown}');

    const technologyOption = getByRole('option', { name: 'Technology' });

    await waitFor(() => {
      expect(trigger).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-activedescendant', technologyOption.id);
    });

    await user.keyboard('{ArrowDown}');

    const sportsOption = getByRole('option', { name: 'Sports' });

    await waitFor(() => {
      expect(trigger).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-activedescendant', sportsOption.id);
    });

    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenLastCalledWith(['tech', 'sports']);
  });

  it('closes dropdown and keeps focus on trigger on Escape', async () => {
    const user = userEvent.setup();

    const { getByRole, queryByRole } = renderWithProvider(
      <FormControl.MultiSelect id="interests" options={OPTIONS} aria-label="Interests" />
    );

    const trigger = getByRole('combobox');
    trigger.focus();
    await user.keyboard('{ArrowDown}');

    const technologyOption = getByRole('option', { name: 'Technology' });

    await waitFor(() => {
      expect(trigger).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-activedescendant', technologyOption.id);
    });

    await user.keyboard('{Escape}');

    expect(queryByRole('listbox')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('renders the listbox outside a clipping container and keeps focus on the trigger', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { getByRole, getByTestId, findByRole } = renderWithProvider(
      <div data-testid="clip" style={{ overflow: 'auto' }}>
        <FormControl.MultiSelect
          id="interests"
          options={OPTIONS}
          onChange={onChange}
          aria-label="Interests"
        />
      </div>
    );
    const trigger = getByRole('combobox');

    await user.click(trigger);
    const listbox = await findByRole('listbox');

    expect(getByTestId('clip').contains(listbox)).toBe(false);
    expect(trigger).toHaveAttribute('aria-controls', listbox.id);

    await user.click(getByRole('option', { name: 'Technology' }));

    expect(onChange).toHaveBeenLastCalledWith(['tech']);
    expect(getByRole('listbox')).toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('portals the listbox into the nearest data-theme region', async () => {
    const user = userEvent.setup();
    const { getByRole, getByTestId, findByRole } = renderWithProvider(
      <div data-testid="themed" data-theme="dark">
        <div style={{ overflow: 'hidden' }}>
          <FormControl.MultiSelect id="interests" options={OPTIONS} aria-label="Interests" />
        </div>
      </div>
    );

    await user.click(getByRole('combobox'));
    const listbox = await findByRole('listbox');

    expect(listbox.parentElement?.closest('[data-theme]')).toBe(getByTestId('themed'));
    expect(listbox.parentElement?.closest('[style]')).toBeNull();
  });

  describe('inside a Dialog', () => {
    const renderInDialog = () => {
      const onClose = vi.fn();
      renderWithProvider(
        <Dialog.Root open onClose={onClose} aria-label="Filters">
          <Dialog.Content>
            <FormControl.MultiSelect id="interests" options={OPTIONS} aria-label="Interests" />
          </Dialog.Content>
        </Dialog.Root>
      );
      return onClose;
    };

    const waitForDialog = () =>
      waitFor(() => expect(screen.getByRole('dialog')).toHaveAttribute('data-status', 'open'));

    it('portals the listbox into the dialog', async () => {
      const user = userEvent.setup();
      renderInDialog();
      await waitForDialog();

      await user.click(screen.getByRole('combobox'));

      expect(screen.getByRole('dialog').contains(screen.getByRole('listbox'))).toBe(true);
    });

    it('closes only the MultiSelect on Escape', async () => {
      const user = userEvent.setup();
      const onClose = renderInDialog();
      await waitForDialog();

      await user.click(screen.getByRole('combobox'));
      expect(screen.getByRole('listbox')).toBeInTheDocument();

      await user.keyboard('{Escape}');

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(onClose).not.toHaveBeenCalled();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('toggles options without closing the dialog', async () => {
      const user = userEvent.setup();
      const onClose = renderInDialog();
      await waitForDialog();

      await user.click(screen.getByRole('combobox'));
      await user.click(screen.getByRole('option', { name: 'Sports' }));

      expect(screen.getByRole('option', { name: 'Sports' })).toHaveAttribute(
        'aria-selected',
        'true'
      );
      expect(screen.getByRole('listbox')).toBeInTheDocument();
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe('dropdown scrolling', () => {
    const originalScrollIntoView = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      'scrollIntoView'
    );
    const scrollIntoView = vi.fn<HTMLElement['scrollIntoView']>();

    beforeEach(() => {
      scrollIntoView.mockClear();
      Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
        configurable: true,
        value: scrollIntoView,
      });
    });

    afterEach(() => {
      vi.restoreAllMocks();
      if (originalScrollIntoView) {
        Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', originalScrollIntoView);
      } else {
        Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
      }
    });

    it('navigates without scrolling the page or ancestors', async () => {
      const user = userEvent.setup();
      const { getByRole, findByRole } = renderWithProvider(
        <FormControl.MultiSelect id="interests" options={OPTIONS} aria-label="Interests" />
      );
      const trigger = getByRole('combobox');

      trigger.focus();
      await user.keyboard('{ArrowDown}');
      await findByRole('listbox');
      await user.keyboard('{ArrowDown}');

      expect(trigger).toHaveAttribute(
        'aria-activedescendant',
        getByRole('option', { name: 'Sports' }).id
      );
      expect(scrollIntoView).not.toHaveBeenCalled();
    });

    it('scrolls the list to keep the active option visible', async () => {
      const user = userEvent.setup();
      const { getByRole, findByRole } = renderWithProvider(
        <FormControl.MultiSelect id="interests" options={OPTIONS} aria-label="Interests" />
      );
      const trigger = getByRole('combobox');

      // The list shows 100px; Sports sits below that, from 150px to 190px.
      vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(100);
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
        this: HTMLElement
      ) {
        const top = this.textContent === 'Sports' ? 150 : 0;
        return { top, bottom: top + 40 } as DOMRect;
      });

      trigger.focus();
      await user.keyboard('{ArrowDown}');
      const listbox = await findByRole('listbox');
      await waitFor(() => expect(listbox.style.visibility).toBe(''));
      await user.keyboard('{ArrowDown}');

      await waitFor(() => expect(listbox.scrollTop).toBe(90));
      expect(scrollIntoView).not.toHaveBeenCalled();
    });
  });
});
