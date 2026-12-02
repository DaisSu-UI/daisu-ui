# Android 原生视觉基准（4 个状态）

这是经过功能操作、人工截图复核和再次采集比较的4个原生状态，不是96页全库视觉验收通过。设备、主题、语言、Bundle及图像摘要见 manifest.json。C批次的空白、系统通知和渲染过渡图不纳入这里。

新增 Tour 第一步浅色 / 深色，以及 FloatingPanel 自定义锚点深色。Tour 从详情首屏点击“开始引导”，等待定位及淡入结束；FloatingPanel 点击“自定义锚点”，保留初始290px高度。这3个AK状态分别再次采集，严格像素比较均为0个不同像素。

复现：LynxExplorer 打开 /ui-demo/sidebar-page，浅色、简体中文、默认字体比例；依次选择四、六、二、一、四分类，等待300ms淡入结束。确认右侧标题四、行内容及图标可见，点击禁用分类七后应保持分类四。采集1080×2310原图；系统通知或宿主工具栏状态不同需重新采集，不能自动覆盖基准。

使用 ImageMagick 的严格像素比较（退出0才通过）：

```sh
compare -metric AE apps/demo/e2e/native-baselines/android-pct-al10/sidebar-page-category4-light.png /绝对路径/实际截图.png /tmp/sidebar-native-diff.png
```

本次重新采集结果为0个不同像素。比较应使用同设备、尺寸、字体、宿主和主题；出现差异先检查 diff，再决定是回归还是经过审核的视觉变更。禁止自动更新基准掩盖缺陷。后续组件逐项验收后再加入清单。原始全尺寸证据保留在artifacts中，不作为npm生产资源。
