# Third-party notices

## Tabler Icons

The bundled SVG glyphs are generated from Tabler Icons 3.53.0, licensed under MIT. Copyright (c) 2020-2026 Paweł Kuna. The complete license is distributed as `dist/icons/LICENSE.tabler`. Public icon names are mapped to bundled glyphs in the source catalog; generation uses `npm run icons:generate`.

Upstream: https://github.com/tabler/tabler-icons

## TDesign Icons

智能分类的描边和填充图标来自 `tdesign-icons-svg` 0.4.8（MIT）。Copyright (c) 2021-present TDesign。完整许可证随包分发于 `dist/icons/LICENSE.tdesign`。图形沿用上游 SVG 路径并对齐库内 SVG 视口。

Upstream: https://github.com/Tencent/tdesign-icons

## Lynx UI

本库通过 npm 依赖使用官方 `@lynx-js/lynx-ui` 的 List、FeedList 和 Swiper 等组件。项目：https://github.com/lynx-family/lynx-ui ，许可证为 Apache-2.0，其声明由对应依赖包提供。

## Lynx Gesture Runtime

本库直接依赖 `@lynx-js/gesture-runtime` 2.1.1，为 PagedList 的 MTS 刷新与边缘手势提供运行时。项目：https://github.com/lynx-family/lynx-stack/tree/main/packages/lynx/gesture-runtime ，许可证为 Apache-2.0，其声明由对应依赖包提供。

## Other runtime dependencies

TanStack Router、abort-controller、fflate、htmlparser2、JsBarcode、qrcode-generator 和 url-search-params-polyfill 均通过 npm 依赖分发，各自版权与许可证以对应安装包中的声明为准。

## Demo assets

The local illustration, video and melody assets are generated from the original SVG scenes and synthesis commands in this repository. They are maintained with the Demo and are not included in the published component package.

## ReactLynx Use

本库直接依赖 `@lynx-js/react-use` 0.2.2，使用 `useTouchEmulation` 统一触摸与鼠标事件。项目：https://github.com/lynx-community/reactlynx-use ，许可证为 Apache-2.0，其声明由对应依赖包提供。

## extended_image

ImagePreview 的滑动缩放、背景透明度、退出阈值和回弹机制参考 fluttercandies/extended_image；Lynx 主线程手势和转场由本库实现，不包含 Flutter 运行时依赖。参考源码：`lib/src/gesture/slide_page.dart`、`lib/src/gesture/utils.dart` 和 `example/lib/common/widget/hero.dart`。

Upstream: https://github.com/fluttercandies/extended_image

```text
MIT License

Copyright (c) 2019 zmtzawqlp

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
