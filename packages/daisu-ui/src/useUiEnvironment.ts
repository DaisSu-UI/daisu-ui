import { useEffect, useInitData, useState } from "@lynx-js/react";
import {
  resolveUiEnvironment,
  uiEnvironmentEvent,
} from "./environmentModel.js";
import type { UiEnvironmentInput } from "./environmentModel.js";

/** GlobalProps for native hosts; a named event for the Flutter sendEvent bridge. */
export function useUiEnvironment(
  override?: UiEnvironmentInput,
  enabled = true,
) {
  const data = useInitData() as UiEnvironmentInput & {
    environmentBridge?: string;
  };
  const [environment, setEnvironment] = useState(() =>
    resolveUiEnvironment(lynx.__globalProps, resolveUiEnvironment(data)),
  );
  useEffect(() => {
    if (!enabled) return;
    const events = lynx.getJSModule("GlobalEventEmitter");
    const update = (value: unknown) => {
      "background only";
      setEnvironment((previous) => resolveUiEnvironment(value, previous));
    };
    const updateGlobal = () => {
      "background only";
      update(lynx.__globalProps);
    };
    events.addListener(uiEnvironmentEvent, update);
    events.addListener("onGlobalPropsChanged", updateGlobal);
    update(lynx.__globalProps ?? data);
    // Explicit host opt-in: request a fresh snapshot after listeners are ready.
    // This also closes the window between Bundle download and initial render.
    if (data?.environmentBridge === "flutter") {
      NativeModules.FlutterBridge?.postMessage("daisu.environment.ready", "{}");
    }
    return () => {
      events.removeListener(uiEnvironmentEvent, update);
      events.removeListener("onGlobalPropsChanged", updateGlobal);
    };
  }, [enabled]);
  return resolveUiEnvironment(override, environment);
}
