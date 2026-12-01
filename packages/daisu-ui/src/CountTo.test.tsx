import { afterEach, expect, rstest, test } from "@rstest/core";
import { createRef } from "@lynx-js/react";
import { act, cleanup, render } from "@lynx-js/react/testing-library";
import { CountTo } from "./CountTo.js";
import type { CountToRef } from "./CountTo.js";
import { countToValue, formatCountTo } from "./countToModel.js";
afterEach(() => {
  cleanup();
  rstest.useRealTimers();
});
test("CountTo formats negative groups and decimal symbols, clamps precision and ends eased/reversed values exactly", () => {
  expect(formatCountTo(-12345.678, 2, ",", " ")).toBe("-12 345,68");
  expect(formatCountTo(12345, 0, ".", "")).toBe("12345");
  expect(formatCountTo(NaN)).toBe("0");
  expect(formatCountTo(1, Infinity)).toBe("1");
  expect(countToValue(10, -10, 1)).toBe(-10);
  expect(countToValue(0, 100, 0.5, false)).toBe(50);
  expect(countToValue(0, 100, 0.5, true)).toBeGreaterThan(50);
});
test("CountTo manual reverse animation pauses, resumes and completes once, reset restores the exact start value", async () => {
  rstest.useFakeTimers();
  const ref = createRef<CountToRef>(),
    finish = rstest.fn(),
    screen = render(
      <CountTo
        ref={ref}
        startVal={1000}
        endVal={-1000}
        duration={1000}
        autoStart={false}
        useEasing={false}
        onFinish={finish}
      />,
    ),
    value = () =>
      screen.container.querySelector(".ui-count-to-value")!.textContent;
  expect(value()).toBe("1,000");
  ref.current!.start();
  await rstest.advanceTimersByTimeAsync(300);
  ref.current!.pause();
  await rstest.advanceTimersByTimeAsync(0);
  const paused = value();
  expect(paused).not.toBe("1,000");
  await rstest.advanceTimersByTimeAsync(400);
  expect(value()).toBe(paused);
  ref.current!.start();
  await rstest.advanceTimersByTimeAsync(800);
  expect(value()).toBe("-1,000");
  expect(finish).toHaveBeenCalledTimes(1);
  ref.current!.reset();
  await rstest.advanceTimersByTimeAsync(0);
  expect(value()).toBe("1,000");
});
test("CountTo zero duration waits for manual start and emits mounted/finish once, invalid numeric props stay finite", async () => {
  rstest.useFakeTimers();
  const ref = createRef<CountToRef>(),
    finish = rstest.fn(),
    mounted = rstest.fn(),
    screen = render(
      <CountTo
        ref={ref}
        startVal={5}
        endVal={8}
        duration={0}
        autoStart={false}
        onMounted={mounted}
        onFinish={finish}
      />,
    );
  expect(
    screen.container.querySelector(".ui-count-to-value")!.textContent,
  ).toBe("5");
  ref.current!.start();
  ref.current!.start();
  await rstest.advanceTimersByTimeAsync(0);
  expect(
    screen.container.querySelector(".ui-count-to-value")!.textContent,
  ).toBe("8");
  expect(finish).toHaveBeenCalledTimes(1);
  expect(mounted).toHaveBeenCalledTimes(1);
  screen.rerender(
    <CountTo startVal={NaN} endVal={Infinity} duration={Infinity} />,
  );
  await rstest.advanceTimersByTimeAsync(0);
  expect(
    screen.container.querySelector(".ui-count-to-value")!.textContent,
  ).toBe("0");
});
test("CountTo target changes replace previous work, latest finish callbacks are used and unmount cancels timers", async () => {
  rstest.useFakeTimers();
  const first = rstest.fn(),
    latest = rstest.fn(),
    screen = render(<CountTo endVal={100} duration={500} onFinish={first} />);
  await rstest.advanceTimersByTimeAsync(100);
  screen.rerender(<CountTo endVal={200} duration={1000} onFinish={latest} />);
  await rstest.advanceTimersByTimeAsync(500);
  expect(first).not.toHaveBeenCalled();
  expect(latest).not.toHaveBeenCalled();
  await rstest.advanceTimersByTimeAsync(500);
  expect(latest).toHaveBeenCalledTimes(1);
  screen.rerender(<CountTo endVal={300} duration={1000} onFinish={latest} />);
  screen.unmount();
  await rstest.advanceTimersByTimeAsync(2000);
  expect(latest).toHaveBeenCalledTimes(1);
});

test("concurrent CountTo animations share one clock while pause, finish and teardown remain independent", async () => {
  rstest.useFakeTimers();
  const refs = Array.from({ length: 9 }, () => createRef<CountToRef>());
  const finishes = refs.map(() => rstest.fn());
  const screen = render(
    <view>
      {refs.map((ref, index) => (
        <CountTo
          key={index}
          ref={ref}
          startVal={0}
          endVal={100}
          duration={1000}
          useEasing={false}
          onFinish={finishes[index]}
        />
      ))}
    </view>,
  );
  await rstest.advanceTimersByTimeAsync(200);
  // Nine native instances must not schedule nine independent render turns.
  expect(rstest.getTimerCount()).toBe(1);
  refs[0]!.current!.pause();
  await rstest.advanceTimersByTimeAsync(0);
  const paused =
    screen.container.querySelector(".ui-count-to-value")!.textContent;
  await rstest.advanceTimersByTimeAsync(800);
  const values = screen.container.querySelectorAll(".ui-count-to-value");
  expect(values[0]!.textContent).toBe(paused);
  for (let index = 1; index < refs.length; index++) {
    expect(values[index]!.textContent).toBe("100");
    expect(finishes[index]).toHaveBeenCalledTimes(1);
  }
  expect(finishes[0]).not.toHaveBeenCalled();
  expect(rstest.getTimerCount()).toBe(0);
  refs[0]!.current!.start();
  await rstest.advanceTimersByTimeAsync(800);
  expect(values[0]!.textContent).toBe("100");
  expect(finishes[0]).toHaveBeenCalledTimes(1);
  refs[0]!.current!.reset();
  await rstest.advanceTimersByTimeAsync(16);
  await act(async () => screen.unmount());
  // Preact defers passive-effect disposal until its after-paint turn.
  await rstest.advanceTimersByTimeAsync(2000);
  expect(finishes[0]).toHaveBeenCalledTimes(1);
  for (const finish of finishes) expect(finish).toHaveBeenCalledTimes(1);
});
