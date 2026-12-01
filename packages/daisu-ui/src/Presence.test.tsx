import { afterEach, expect, test } from "@rstest/core";
import { cleanup, render, waitFor } from "@lynx-js/react/testing-library";
import { ConfigProvider } from "./ConfigProvider.js";
import { Presence } from "./primitives/Presence.js";

afterEach(cleanup);

test("reduced motion keeps a fade lifecycle and the shown geometry on exit", async () => {
  let leaves = 0;
  const tree = (show: boolean) => (
    <ConfigProvider motion={{ reducedMotion: true }}>
      <Presence
        show={show}
        duration={600}
        initial={{ transform: "translateY(100%)" }}
        enter={{ transform: "translateY(0%)" }}
        exit={{ transform: "translateY(100%)" }}
        className={(phase) => `phase-${phase}`}
        onAfterLeave={() => leaves++}
      >
        <text>Panel</text>
      </Presence>
    </ConfigProvider>
  );
  const screen = render(tree(true));
  await waitFor(() =>
    expect(screen.container.querySelector(".phase-entered")).toBeTruthy(),
  );
  screen.rerender(tree(false));
  expect(screen.container.querySelector(".phase-leaving")).toBeTruthy();
  expect(leaves).toBe(0);
  await waitFor(() => expect(leaves).toBe(1));
  expect(screen.container.querySelector(".phase-leaving")).toBeNull();
});

test("disabled motion finishes immediately even when reduce motion is also enabled", async () => {
  const screen = render(
    <ConfigProvider motion={{ enabled: false, reducedMotion: true }}>
      <Presence
        show
        enter={{ opacity: 1 }}
        duration={600}
        className={(phase) => `phase-${phase}`}
      >
        <text>Panel</text>
      </Presence>
    </ConfigProvider>,
  );
  await waitFor(() =>
    expect(screen.container.querySelector(".phase-entered")).toBeTruthy(),
  );
});

test("entered content updates retain the shown opacity and transform", async () => {
  const tree = (width: number) => <Presence
    show
    initial={{ opacity: 0, transform: "translateY(100%)" }}
    enter={{ opacity: [0, 1], transform: "translateY(0%)" }}
    style={{ width: `${width}px` }}
    className={phase => `phase-${phase}`}
  ><text>{width}</text></Presence>;
  const screen = render(tree(150));
  await waitFor(() => expect(screen.container.querySelector(".phase-entered")).toBeTruthy());
  screen.rerender(tree(250));
  const panel = screen.container.querySelector(".phase-entered") as HTMLElement;
  expect(panel.style.width).toBe("250px");
  expect(panel.style.opacity).toBe("1");
  expect(panel.style.transform).toBe("translateY(0%)");
});
