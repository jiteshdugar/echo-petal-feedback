import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeToggle } from "@/components/theme-toggle";

describe("Theme preference", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("uses the system dark preference when no choice is saved", () => {
    const original = window.matchMedia("(prefers-color-scheme: dark)");
    vi.spyOn(window, "matchMedia").mockReturnValue({ ...original, matches: true });
    render(<ThemeToggle />);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("respects a saved light choice over the system dark preference", () => {
    localStorage.setItem("feedback-theme", "light");
    const original = window.matchMedia("(prefers-color-scheme: dark)");
    vi.spyOn(window, "matchMedia").mockReturnValue({ ...original, matches: true });
    render(<ThemeToggle />);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("persists dark and light choices and restores them on remount", () => {
    const first = render(<ThemeToggle />);
    fireEvent.click(screen.getByRole("button"));
    expect(localStorage.getItem("feedback-theme")).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    first.unmount();
    render(<ThemeToggle />);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    fireEvent.click(screen.getByRole("button"));
    expect(localStorage.getItem("feedback-theme")).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});