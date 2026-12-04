import test from "node:test";
import assert from "node:assert/strict";
import {
  defaultUiEnvironment,
  resolveUiEnvironment,
  scaledFontLength,
  typographyTokens,
} from "../packages/daisu-ui/dist/environmentModel.js";
import {
  calendarPanels,
  calendarScrollTarget,
} from "../packages/daisu-ui/dist/calendarModel.js";
import { readFileSync, readdirSync } from "node:fs";
test('viewport status bar inset follows valid host updates and accepts zero after rotation', () => {
  const host = resolveUiEnvironment({ statusBarHeight: 48 });
  assert.equal(host.statusBarHeight, 48);
  assert.equal(resolveUiEnvironment({ statusBarHeight: -1 }, host), host);
  assert.equal(resolveUiEnvironment({ statusBarHeight: NaN }, host), host);
  assert.equal(resolveUiEnvironment({ statusBarHeight: 0 }, host).statusBarHeight, 0);
});

test('host font families reach typography tokens and empty updates restore the platform default', () => {
  const host = resolveUiEnvironment({ fontFamily: 'DaisuHostFont_abc', fontScale: 1.5 });
  assert.equal(typographyTokens(host)['--cso-ui-font-family'], 'DaisuHostFont_abc');
  assert.equal(resolveUiEnvironment({ fontScale: 2 }, host).fontFamily, host.fontFamily);
  assert.equal(resolveUiEnvironment({ fontFamily: 'bad;rule' }, host), host);
  assert.equal(typographyTokens(resolveUiEnvironment({ fontFamily: '' }, host))['--cso-ui-font-family'], 'sans-serif');
});

test("host updates merge dimensions, reject invalid sizes and preserve unchanged snapshots", () => {
  const folded = resolveUiEnvironment({
    screenWidth: 800,
    viewportWidth: 760,
    viewportHeight: 600,
    fontScale: 1.5,
  });
  const unfolded = resolveUiEnvironment({ viewportWidth: 1100 }, folded);
  assert.deepEqual(
    [
      unfolded.screenWidth,
      unfolded.viewportWidth,
      unfolded.viewportHeight,
      unfolded.fontScale,
    ],
    [800, 1100, 600, 1.5],
  );
  assert.equal(
    resolveUiEnvironment(
      { viewportWidth: 0, fontScale: NaN, screenWidth: -10 },
      unfolded,
    ),
    unfolded,
  );
  assert.equal(resolveUiEnvironment(undefined), defaultUiEnvironment);
});

test("nonlinear font sizes are preserved, invalid entries are rejected and new scale clears stale mappings", () => {
  const environment = resolveUiEnvironment({
    fontScale: 2,
    fontSizes: { 14: 28, 24: 38, 30: Infinity, bad: 4 },
  });
  assert.equal(scaledFontLength(24, environment), "38px");
  assert.equal(scaledFontLength("14px", environment), "28px");
  assert.equal(scaledFontLength("1.5em", environment), "1.5em");
  assert.equal(typographyTokens(environment)["--cso-ui-length-44"], "88px");
  assert.equal(typographyTokens(environment)["--cso-ui-font-24"], "38px");
  assert.deepEqual(
    resolveUiEnvironment({ fontScale: 1.2 }, environment).fontSizes,
    {},
  );
});

test("calendar virtual geometry and selected-date offsets scale together", () => {
  const props = {
    minDate: new Date(2026, 0, 1).getTime(),
    maxDate: new Date(2026, 3, 30).getTime(),
  };
  const date = new Date(2026, 2, 22).getTime();
  const base = calendarPanels(props, false, date);
  const enlarged = calendarPanels(props, false, date, 2);
  for (let index = 0; index < base.length; index++) {
    assert.equal(enlarged[index].height, base[index].height * 2);
    assert.equal(enlarged[index].offset, base[index].offset * 2);
  }
  assert.equal(
    calendarScrollTarget(enlarged, date, props, 2).offset,
    calendarScrollTarget(base, date, props).offset * 2,
  );
});

test("every default typography token has a host-scaled value and preserves its unscaled fallback", () => {
  const source = new URL("../packages/daisu-ui/src/", import.meta.url);
  const tokens = typographyTokens(resolveUiEnvironment({ fontScale: 2 }));
  const files = readdirSync(source)
    .filter((name) => name.endsWith(".css"))
    .map((name) => new URL(name, source));
  files.push(
    new URL("../apps/demo/src/features/ui-demo/styles.css", import.meta.url),
  );
  for (const file of files)
    for (const match of readFileSync(file, "utf8").matchAll(
      /var\((--cso-ui-(?:font|length)-(\d+)),\s*(\d+)px\)/g,
    )) {
      assert.equal(match[2], match[3], `${file}: design fallback changed`);
      assert.equal(
        tokens[match[1]],
        `${Number(match[2]) * 2}px`,
        `${file}: missing scaled token`,
      );
    }
});
