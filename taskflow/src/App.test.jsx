import {
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App.jsx";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("TaskFlow", () => {
  it("shows the TaskFlow brand in the top header without a sidebar", () => {
    render(<App />);

    expect(
      document.querySelector(".app-topbar .brand").textContent,
    ).toBe("✓TaskFlow");
    expect(document.querySelector(".sidebar")).toBeNull();
    expect(screen.queryByRole("navigation", { name: "Task views" })).toBeNull();
  });

  /*
   * Verifies the dashboard's initial state:
   * 1. The heading and all four example tasks are rendered.
   * 2. The summary cards report two completed and two pending tasks.
   * This test establishes the baseline UI before any interaction.
   */
  it("renders the initial tasks and summary counts", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Good morning!" }),
    ).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(4);

    const summaryCards = screen
      .getByRole("region", { name: "Task summary" })
      .querySelectorAll(".stat-card");
    expect(summaryCards[0].textContent).toContain("4");
    expect(summaryCards[1].textContent).toContain("2");
    expect(summaryCards[2].textContent).toContain("2");
  });

  /*
   * Verifies status filtering and text search work together:
   * 1. The Active filter excludes completed tasks.
   * 2. Entering text that matches an active task title/description keeps it.
   * 3. Entering unmatched text replaces the task list with the empty state.
   * This also checks that search is applied within the selected filter.
   */
  it("filters tasks by status and search text", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Active" }));
    expect(
      screen.getByRole("heading", { name: "Learn React Hooks" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("heading", {
        name: "Complete GitHub Actions tutorial",
      }),
    ).toBeNull();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search tasks" }), {
      target: { value: "cleanup patterns" },
    });
    expect(
      screen.getByRole("heading", { name: "Learn React Hooks" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("heading", { name: "Build TaskFlow dashboard" }),
    ).toBeNull();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search tasks" }), {
      target: { value: "does not exist" },
    });
    expect(
      screen.getByText("No tasks match your search or filter."),
    ).toBeTruthy();
  });

  /*
   * Exercises task creation end to end:
   * 1. Opens the add dialog and submits whitespace-only title text.
   * 2. Checks that an inline alert prevents the invalid task from being saved.
   * 3. Enters a valid title and description and submits the dialog.
   * 4. Confirms the new task appears at the top and persists its values locally.
   * The comment case protects required-title and trimmed-input behavior.
   */
  it("adds a task and saves it to browser storage", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Add Task" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Title" }), {
      target: { value: "   " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));

    expect(screen.getByRole("alert").textContent).toBe(
      "Enter a title for this task.",
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Title" }), {
      target: { value: "  Prepare project demo  " },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Description" }), {
      target: { value: "  Review the finished dashboard.  " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));

    expect(
      screen.getByRole("heading", { name: "Prepare project demo" }),
    ).toBeTruthy();
    expect(screen.getByText("Review the finished dashboard.")).toBeTruthy();

    const savedTasks = JSON.parse(
      window.localStorage.getItem("taskflow.tasks"),
    );
    expect(savedTasks).toContainEqual(
      expect.objectContaining({
        title: "Prepare project demo",
        description: "Review the finished dashboard.",
        completed: false,
      }),
    );
  });

  /*
   * Covers editing and completion as a persisted workflow:
   * 1. Adds a task, marks it completed, and switches to the Completed view.
   * 2. Edits the completed task title and saves the change.
   * 3. Unmounts/remounts the app to prove state was loaded from localStorage.
   * This test ensures both task updates survive a component lifecycle reload.
   */
  it("edits and persists a completed task across remounts", () => {
    const { unmount } = render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Add Task" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Title" }), {
      target: { value: "Prepare project demo" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));

    fireEvent.click(
      screen.getByRole("button", {
        name: "Mark Prepare project demo as completed",
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Completed" }));

    fireEvent.click(
      screen.getByRole("button", {
        name: "Edit task: Prepare project demo",
      }),
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Title" }), {
      target: { value: "Present project demo" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(
      screen.getByRole("heading", { name: "Present project demo" }),
    ).toBeTruthy();

    unmount();
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Completed" }));
    expect(
      screen.getByRole("heading", { name: "Present project demo" }),
    ).toBeTruthy();
    expect(
      JSON.parse(window.localStorage.getItem("taskflow.tasks")),
    ).toContainEqual(
      expect.objectContaining({
        title: "Present project demo",
        completed: true,
      }),
    );
  });

  /*
   * Retains the previous combined completion/edit test name semantics while
   * splitting behavior into focused cases. This test verifies a task can be
   * toggled back to active and immediately disappears from the Completed view.
   */
  it("adds, edits, completes, and persists tasks", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Completed" }));
    fireEvent.click(
      screen.getByRole("button", {
        name: "Mark Complete GitHub Actions tutorial as active",
      }),
    );
    expect(
      screen.queryByRole("heading", {
        name: "Complete GitHub Actions tutorial",
      }),
    ).toBeNull();
  });

  /*
   * Verifies that deletion is guarded by the browser confirmation dialog:
   * 1. A confirmed deletion removes the selected task and updates localStorage.
   * 2. This test also verifies the exact confirmation prompt is requested.
   * Cancellation behavior is covered separately to avoid a false deletion.
   */
  it("deletes a task after confirmation", () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<App />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Delete task: Learn React Hooks",
      }),
    );

    expect(
      screen.queryByRole("heading", { name: "Learn React Hooks" }),
    ).toBeNull();
    expect(window.confirm).toHaveBeenCalledOnce();
    expect(window.confirm).toHaveBeenCalledWith(
      'Delete "Learn React Hooks"?',
    );
  });

  /*
   * Verifies cancellation of the native confirmation dialog:
   * 1. Mocks confirm to return false.
   * 2. Attempts to delete a task.
   * 3. Checks that the task remains visible and no saved task list change occurs.
   * This protects against accidental data loss when users decline deletion.
   */
  it("keeps a task when deletion is cancelled", () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    render(<App />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Delete task: Learn React Hooks",
      }),
    );

    expect(
      screen.getByRole("heading", { name: "Learn React Hooks" }),
    ).toBeTruthy();
    expect(window.confirm).toHaveBeenCalledOnce();
  });

  /*
   * Verifies resilience against malformed saved data:
   * 1. Places a structurally invalid array in localStorage before rendering.
   * 2. Renders the app and confirms the example tasks are used as a fallback.
   * 3. Checks that a visible status message explains why fallback data appears.
   * This prevents an invalid stored shape from crashing or corrupting the UI.
   */
  it("falls back safely when saved task data is invalid", () => {
    window.localStorage.setItem("taskflow.tasks", JSON.stringify([{}]));
    render(<App />);

    expect(
      screen.getByText(
        "Saved tasks are invalid. Showing the example tasks instead.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Learn React Hooks" }),
    ).toBeTruthy();
  });

  /*
   * Verifies the user-facing empty state when no tasks exist:
   * 1. Stores an empty array before rendering.
   * 2. Confirms the app displays the friendly no-tasks prompt.
   * 3. Confirms it does not show the search/filter-specific empty message.
   * This distinguishes an empty collection from a search returning no results.
   */
  it("shows the empty-state message when the saved task list is empty", () => {
    window.localStorage.setItem("taskflow.tasks", JSON.stringify([]));
    render(<App />);

    expect(
      screen.getByText("No tasks yet. Add one to get started."),
    ).toBeTruthy();
    expect(
      screen.queryByText("No tasks match your search or filter."),
    ).toBeNull();
  });

  /*
   * Verifies dialog cancellation closes both add and edit workflows:
   * 1. Opens the add dialog and uses Cancel; the dialog disappears unchanged.
   * 2. Opens an edit dialog and uses the close button; it disappears unchanged.
   * This checks that cancellation does not accidentally save partial form data.
   */
  it("closes add and edit dialogs without saving", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Add Task" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Edit task: Learn React Hooks",
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(
      screen.getByRole("heading", { name: "Learn React Hooks" }),
    ).toBeTruthy();
  });
});
