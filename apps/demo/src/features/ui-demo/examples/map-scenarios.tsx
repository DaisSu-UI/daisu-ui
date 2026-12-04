import { useInitData, useState } from "@lynx-js/react";
import { Dialog, MapLocation, MapPicker } from "@daisu-ui/ui";
import type { MapPickerProps, MapPlace } from "@daisu-ui/ui";
import { useRouterSnapshot } from "@daisu-ui/ui/router";
import { useAppRouter } from "../../../app/router.js";
import { useDemoLocale } from "../demoLocale.js";
import { requestCurrentLocation } from "../../../lib/mapLocation.js";
export type DemoMapPickerOptions = Pick<
  MapPickerProps,
  | "hideSearch"
  | "searchRadius"
  | "nearbyRadius"
  | "maxSearchRadius"
  | "searchCenter"
  | "pageSize"
  | "queryTimeout"
>;
export function MapScenarioPage({
  kind,
  onBack,
  theme,
  statusBarHeight = 0,
  ...options
}: {
  kind: "picker" | "location";
  onBack: () => void;
  theme: "light" | "dark";
  statusBarHeight?: number;
} & DemoMapPickerOptions) {
  const init = useInitData() as {
    browserMedia?: boolean;
    bottomSafeAreaHeight?: number;
    mapPickerOptions?: DemoMapPickerOptions;
  };
  const router = useAppRouter(),
    snapshot = useRouterSnapshot(router);
  const active =
    snapshot.entries[snapshot.entries.length - 1]!.route.page ===
    (kind === "picker" ? "map-picker" : "map-location");
  const [selected, setSelected] = useState<MapPlace | null>(null),
    [sent, setSent] = useState(false);
  const { text } = useDemoLocale();
  return (
    <view className="page">
      {kind === 'location' ? <MapLocation value={{ id: 'demo-fixed-location', name: text('位置详情'), address: '', latitude: 22.2677, longitude: 113.5818 }} active={active} dark={theme === 'dark'} statusBarHeight={statusBarHeight} safeAreaBottom={Number(init.bottomSafeAreaHeight) || 0} onBack={onBack} /> : <MapPicker
        {...init.mapPickerOptions}
        {...options}
        variant={kind}
        active={active}
        dark={theme === "dark"}
        defaultCenter={
          kind === "picker"
            ? { latitude: 36.6726, longitude: 117.1322 }
            : { latitude: 22.2677, longitude: 113.5818 }
        }
        statusBarHeight={statusBarHeight}
        safeAreaBottom={Number(init.bottomSafeAreaHeight) || 0}
        requestLocation={(receive) => {
          "background only";
          return requestCurrentLocation(!!init.browserMedia, receive);
        }}
        onCancel={onBack}
        onConfirm={({ place }) => {
          "background only";
          setSelected(place);
          setSent(true);
        }}
      />}
      <Dialog
        show={sent && !!selected}
        onChange={setSent}
        title={text("选址结果")}
        msg={
          selected
            ? `${selected.name}\n${selected.address}\n${selected.latitude.toFixed(6)}, ${selected.longitude.toFixed(6)}\n${selected.source ?? "saved"} · ${selected.coordinateSystem ?? "gcj02"} · ${selected.matchBasis ?? ""}`
            : ""
        }
        confirmButtonText={text("完成")}
        rootPortal
      />
    </view>
  );
}
