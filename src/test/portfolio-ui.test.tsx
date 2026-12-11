import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Assistant } from "@/components/portfolio/assistant";
import { CVButton } from "@/components/portfolio/layout";
import { ProjectCards } from "@/components/portfolio/projects";

describe("Portfolio UI interactions", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    if (!globalThis.ResizeObserver) {
      globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders Quick Q&A, answers prompts, and clears session history", () => {
    render(<Assistant />);

    expect(screen.getByRole("heading", { name: "Quick Q&A" })).toBeInTheDocument();
    expect(screen.queryByText("DEMO")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Is he ready for Python\/ML job roles\?/i }),
    );

    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(
      screen.getByText(/Mrigendra is seeking Software, Python, and AI\/ML developer roles/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clear conversation" }));
    expect(
      screen.getByText(/Pick a topic or ask about my projects, stack, and background\./i),
    ).toBeInTheDocument();
  });

  it("opens the CV availability dialog", () => {
    render(<CVButton />);

    fireEvent.click(screen.getByRole("button", { name: /Download CV/i }));
    expect(screen.getByText("CV coming soon")).toBeInTheDocument();
  });

  it("renders all 3 project cards and opens project detail dialog", () => {
    render(<ProjectCards />);

    expect(screen.getByText("Student Attention Analysis")).toBeInTheDocument();
    expect(screen.getByText("Facial Recognition Attendance")).toBeInTheDocument();
    expect(screen.getByText("ML & Data Science Projects")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "View Vision-Based Student Attention Analysis System" }),
    );

    expect(
      screen.getByText(/A vision-based pipeline using OpenCV and MediaPipe/i),
    ).toBeInTheDocument();
  });
});
