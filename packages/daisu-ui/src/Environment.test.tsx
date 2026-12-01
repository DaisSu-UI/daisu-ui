import { expect, test } from "@rstest/core";
import { act, cleanup, render, waitFor } from "@lynx-js/react/testing-library";
import { useState } from "@lynx-js/react";
import { ConfigProvider, useConfigProvider } from "./ConfigProvider.js";
import { Text } from "./Text.js";
import { Button } from "./Button.js";
import { RootPortal, RootPortalHost } from "./RootPortal.js";
import { uiEnvironmentEvent } from "./environmentModel.js";

function Snapshot() {
  const { environment } = useConfigProvider();
  const [draft] = useState("retained draft");
  return (
    <text className="environment-snapshot">
      {JSON.stringify({ ...environment, draft })}
    </text>
  );
}
test("system font/viewport updates reach nested providers and portals without resetting state; local scale stays fixed", async () => {
  try {
    const screen = render(
      <ConfigProvider>
        <RootPortalHost>
          <Snapshot />
          <Text text="scaled" size={16} lineHeight={24} />
          <ConfigProvider fontScale={1}>
            <Text text="fixed" size={16} />
          </ConfigProvider>
          <ConfigProvider>
            <RootPortal>
              <Text text="portal" size={16} />
              <Button label="action" />
            </RootPortal>
          </ConfigProvider>
        </RootPortalHost>
      </ConfigProvider>,
    );
    await waitFor(() =>
      expect(screen.container.querySelector(".ui-config-portal")).toBeTruthy(),
    );
    await act(() => {
      lynx
        .getJSModule("GlobalEventEmitter")
        .emit(uiEnvironmentEvent, [
          {
            viewportWidth: 900,
            viewportHeight: 700,
            fontScale: 2,
            fontSizes: { 16: 30 },
            fontFamily: 'DaisuHostFont_test',
          },
        ]);
    });
    const texts = screen.container.querySelectorAll(".ui-text");
    expect(texts[0]!.getAttribute("style")).toContain("font-size: 30px");
    expect(texts[1]!.getAttribute("style")).toContain("font-size: 16px");
    expect(texts[2]!.getAttribute("style")).toContain("font-size: 30px");
    // The test renderer uses Object.assign(style, tokens), so custom properties
    // are own style keys rather than part of the serialized style attribute.
    expect(
      Reflect.get(
        screen.container.querySelector<HTMLElement>(".ui-config-portal")!.style,
        "--cso-ui-length-40",
      ),
    ).toBe("80px");
    expect(Reflect.get(
      screen.container.querySelector<HTMLElement>('.ui-config-portal')!.style,
      '--cso-ui-font-family',
    )).toBe('DaisuHostFont_test');
    const value = JSON.parse(
      screen.container.querySelector(".environment-snapshot")!.textContent!,
    );
    expect(value).toMatchObject({
      viewportWidth: 900,
      fontScale: 2,
      fontFamily: 'DaisuHostFont_test',
      draft: "retained draft",
    });
    screen.unmount();
    // Teardown removes listeners; a subsequent host update is safe.
    lynx
      .getJSModule("GlobalEventEmitter")
      .emit(uiEnvironmentEvent, [{ fontScale: 1 }]);
  } finally {
    cleanup();
  }
});

test("scope font overrides scale theme aliases once, inherit and can return to following the host", () => {
  try {
    const tree = (fontScale?: number) => (
      <ConfigProvider
        environment={{ fontScale: 2 }}
        themeVars={{ buttonFontSize: 18 }}
      >
        <ConfigProvider fontScale={fontScale}>
          <Text text="value" size={14} />
        </ConfigProvider>
      </ConfigProvider>
    );
    const screen = render(tree(1));
    expect(
      screen.container.querySelector(".ui-text")!.getAttribute("style"),
    ).toContain("font-size: 14px");
    screen.rerender(tree());
    expect(
      screen.container.querySelector(".ui-text")!.getAttribute("style"),
    ).toContain("font-size: 28px");
    expect(
      Reflect.get(
        screen.container.querySelectorAll<HTMLElement>(
          ".ui-config-provider",
        )[1]!.style,
        "--cso-ui-button-font-size",
      ),
    ).toBe("36px");
  } finally {
    cleanup();
  }
});
