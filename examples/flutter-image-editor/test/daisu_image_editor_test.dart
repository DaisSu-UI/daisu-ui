import 'dart:io';
import 'package:image/image.dart' as img;
import 'package:test/test.dart';
import 'package:daisu_image_editor_example/daisu_image_editor.dart';

void main() {
  late Directory directory;
  late DaisuImageEditorAdapter adapter;
  late File original;
  setUp(() async {
    directory = await Directory.systemTemp.createTemp('daisu-editor-test-');
    final image = img.Image(width: 4, height: 3);
    for (var y = 0; y < 3; y++) {
      for (var x = 0; x < 4; x++) {
        image.setPixelRgba(x, y, 20 + x * 50, 30 + y * 70, 5, 255);
      }
    }
    original = await File(
      '${directory.path}/original.png',
    ).writeAsBytes(img.encodePng(image));
    adapter = DaisuImageEditorAdapter(
      temporaryDirectory: directory,
      readImage: (uri) => File(uri).readAsBytes(),
    );
  });
  tearDown(() async {
    await adapter.dispose();
    await directory.delete(recursive: true);
  });
  test(
    'clockwise rotation and flips use rotated image axes before crop',
    () async {
      final source =
          await adapter.handle('media.image.prepare', {'uri': original.path})
              as Map;
      final result =
          await adapter.handle('media.image.export', {
                'version': 1,
                'source': source,
                'rotation': 90,
                'flipX': true,
                'flipY': false,
                'crop': {'x': 0, 'y': 0, 'width': 3, 'height': 4},
                'output': {
                  'width': 3,
                  'height': 4,
                  'fileType': 'png',
                  'quality': 1.0,
                },
              })
              as Map;
      final image = img.decodePng(
        await File(result['tempFilePath'] as String).readAsBytes(),
      )!;
      expect(image.width, 3);
      expect(image.height, 4);
      expect(image.getPixel(0, 0).r, 20);
      expect(image.getPixel(0, 0).g, 30);
      expect(image.getPixel(2, 3).r, 170);
      expect(image.getPixel(2, 3).g, 170);
      await adapter.release(result['tempFilePath'] as String);
      expect(await File(result['tempFilePath'] as String).exists(), false);
      await adapter.release(original.path);
      expect(await original.exists(), true);
    },
  );
  test('rejects forged sources and out-of-bounds rectangles', () async {
    final source =
        await adapter.handle('media.image.prepare', {'uri': original.path})
            as Map;
    final request = {
      'version': 1,
      'source': source,
      'rotation': 0,
      'flipX': false,
      'flipY': false,
      'crop': {'x': 3, 'y': 0, 'width': 4, 'height': 3},
      'output': {'width': 4, 'height': 3, 'fileType': 'jpg', 'quality': 0.9},
    };
    await expectLater(
      adapter.handle('media.image.export', request),
      throwsArgumentError,
    );
    request['source'] = {
      'uri': original.uri.toString(),
      'width': 4,
      'height': 3,
    };
    await expectLater(
      adapter.handle('media.image.export', request),
      throwsArgumentError,
    );
  });
  test(
    'EXIF rotation is baked into the source shared by preview and export',
    () async {
      final image = img.Image(width: 4, height: 3);
      image.exif.imageIfd.orientation = 6;
      final file = await File(
        '${directory.path}/exif.jpg',
      ).writeAsBytes(img.encodeJpg(image));
      final source =
          await adapter.handle('media.image.prepare', {'uri': file.path})
              as Map;
      expect(source['width'], 3);
      expect(source['height'], 4);
      expect(Uri.parse(source['uri'] as String).scheme, 'file');
    },
  );
  test(
    'upscaling clamps source edges and JPEG composites transparency onto white',
    () async {
      final source =
          await adapter.handle('media.image.prepare', {'uri': original.path})
              as Map;
      final result =
          await adapter.handle('media.image.export', {
                'version': 1,
                'source': source,
                'rotation': 0,
                'flipX': false,
                'flipY': false,
                'crop': {'x': 0, 'y': 0, 'width': 4, 'height': 3},
                'output': {
                  'width': 8,
                  'height': 6,
                  'fileType': 'png',
                  'quality': 1.0,
                },
              })
              as Map;
      final resized = img.decodePng(
        await File(result['tempFilePath'] as String).readAsBytes(),
      )!;
      expect(resized.getPixel(0, 0).r, 20);
      expect(resized.getPixel(0, 0).g, 30);
      final transparent = img.Image(width: 2, height: 2, numChannels: 4);
      final file = await File(
        '${directory.path}/alpha.png',
      ).writeAsBytes(img.encodePng(transparent));
      final alphaSource =
          await adapter.handle('media.image.prepare', {'uri': file.path})
              as Map;
      final jpeg =
          await adapter.handle('media.image.export', {
                'version': 1,
                'source': alphaSource,
                'rotation': 0,
                'flipX': false,
                'flipY': false,
                'crop': {'x': 0, 'y': 0, 'width': 2, 'height': 2},
                'output': {
                  'width': 2,
                  'height': 2,
                  'fileType': 'jpg',
                  'quality': 1.0,
                },
              })
              as Map;
      final opaque = img.decodeJpg(
        await File(jpeg['tempFilePath'] as String).readAsBytes(),
      )!;
      expect(opaque.getPixel(0, 0).r, greaterThanOrEqualTo(250));
      expect(opaque.getPixel(0, 0).g, greaterThanOrEqualTo(250));
    },
  );
}
