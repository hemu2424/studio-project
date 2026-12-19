import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { ConfirmDialog } from "@/components/ui/feedback";
afterEach(cleanup);
describe("accessible deletion confirmation", () => {
  it("focuses cancel and allows Escape without deleting", () => {
    const close = vi.fn(),
      confirm = vi.fn();
    render(
      <ConfirmDialog
        title="Delete project?"
        description="This cannot be undone."
        onClose={close}
        onConfirm={confirm}
        pending={false}
      />,
    );
    expect(screen.getByRole("alertdialog")).toHaveAccessibleName("Delete project?");
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(close).toHaveBeenCalledOnce();
    expect(confirm).not.toHaveBeenCalled();
  });
  it("traps keyboard focus and requires explicit destructive confirmation", () => {
    const confirm = vi.fn();
    render(
      <ConfirmDialog
        title="Delete project?"
        description="This cannot be undone."
        onClose={vi.fn()}
        onConfirm={confirm}
        pending={false}
      />,
    );
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(screen.getByRole("button", { name: "Delete permanently" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Delete permanently" }));
    expect(confirm).toHaveBeenCalledOnce();
  });
  it("prevents repeated confirmation while deletion is in progress", () => {
    const close = vi.fn(),
      confirm = vi.fn();
    render(
      <ConfirmDialog
        title="Deleting project"
        description="Please wait."
        onClose={close}
        onConfirm={confirm}
        pending
      />,
    );
    expect(screen.getByRole("button", { name: "Deleting…" })).toBeDisabled();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(close).not.toHaveBeenCalled();
  });
});
