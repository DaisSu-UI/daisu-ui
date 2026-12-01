import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:daisu_flutter_host/ui_environment.dart';

class NonlinearScaler extends TextScaler {
  const NonlinearScaler();
  @override
  double scale(double fontSize) =>
      fontSize <= 16 ? fontSize * 2 : fontSize * 1.5;
  @override
  double get textScaleFactor => 2;
}

void main() {
  test(
    'window and page viewport differ; nonlinear accessibility sizes survive serialization',
    () {
      final result = uiEnvironment(
        const MediaQueryData(
          size: Size(1100, 800),
          textScaler: NonlinearScaler(),
        ),
        const Size(800, 700),
      );
      expect(result['screenWidth'], 1100);
      expect(result['viewportWidth'], 800);
      expect(result['fontScale'], 2);
      expect(result['fontSizes']['14'], 28);
      expect(result['fontSizes']['24'], 36);
    },
  );
}
