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
  it("filters tasks by status and search text", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Active Tasks" }));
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
  });

  it("adds, edits, completes, and persists tasks", () => {
    const { unmount } = render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Add Task" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Title" }), {
      target: { value: "   " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));
    expect(screen.getByRole("alert").textContent).toBe(
      "Enter a title for this task.",
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Title" }), {
      target: { value: "Prepare project demo" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Description" }), {
      target: { value: "Review the finished dashboard." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));

    fireEvent.click(
      screen.getByRole("button", {
        name: "Mark Prepare project demo as completed",
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Completed" }));
    expect(
      screen.getByRole("heading", { name: "Prepare project demo" }),
    ).toBeTruthy();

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
    fireEvent.click(screen.getByRole("button", { name: "Completed Tasks" }));
    expect(
      screen.getByRole("heading", { name: "Present project demo" }),
    ).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem("taskflow.tasks"))).toContainEqual(
      expect.objectContaining({
        title: "Present project demo",
        completed: true,
      }),
    );
  });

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
  });
});
