import 'package:flutter/widgets.dart';

/// Flutter's TextScaler may be nonlinear (Android 14+). Preserve its actual
/// per-size values instead of applying textScaleFactor to every font.
Map<String, dynamic> uiEnvironment(MediaQueryData media, Size viewport) => {
  'screenWidth': media.size.width,
  'screenHeight': media.size.height,
  'viewportWidth': viewport.width,
  'viewportHeight': viewport.height,
  'fontScale': media.textScaler.scale(14) / 14,
  'fontSizes': {
    for (var size = 1; size <= 128; size++)
      '$size': media.textScaler.scale(size.toDouble()),
  },
};
