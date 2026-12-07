import 'dart:io';
import 'dart:isolate';
import 'dart:typed_data';
import 'package:image/image.dart' as img;

/// Inject the application's authenticated file reader and system picker.
/// UI/gestures remain in Lynx; decode/encode runs outside the UI isolate.
class DaisuImageEditorAdapter {
  DaisuImageEditorAdapter({
    required Directory temporaryDirectory,
    required this.readImage,
    this.chooseImage,
  }) : _directory = temporaryDirectory.createTemp('daisu-image-editor-');

  final Future<Uint8List> Function(String uri) readImage;
  final Future<String?> Function()? chooseImage;
  final Future<Directory> _directory;
  final Map<String, (int, int)> _sources = {};
  final Set<String> _owned = {};
  int _sequence = 0;
  bool _disposed = false;
  bool _busy = false;

  /// Wire these method names into the existing request/reply host channel.
  Future<Object?> handle(String method, Map<String, dynamic> params) async {
    if (_disposed) throw StateError('Image editor adapter is disposed');
    if (method == 'media.image.release') {
      await release(params['uri'] as String);
      return null;
    }
    if (_busy) throw StateError('Image editor processor is busy');
    _busy = true;
    try {
      if (method == 'media.image.choose') {
        final picker = chooseImage;
        if (picker == null)
          throw UnsupportedError('Provide the host image picker');
        final uri = await picker();
        return uri == null ? null : {'uri': uri};
      }
      if (method == 'media.image.prepare') {
        final uri = params['uri'];
        if (uri is! String || uri.isEmpty)
          throw ArgumentError('Invalid image URI');
        final bytes = await readImage(uri);
        if (bytes.length > 20 * 1024 * 1024)
          throw ArgumentError('Image exceeds 20 MB');
        final prepared = await Isolate.run(() => _prepare(bytes));
        final file = await _write(prepared.$1, 'png');
        final preparedUri = file.uri.toString();
        _sources[preparedUri] = (prepared.$2, prepared.$3);
        return {
          'uri': preparedUri,
          'width': prepared.$2,
          'height': prepared.$3,
        };
      }
      if (method == 'media.image.export') {
        final source = _map(params['source']);
        final uri = source['uri'];
        final dimensions = _sources[uri];
        if (uri is! String ||
            dimensions == null ||
            dimensions.$1 != source['width'] ||
            dimensions.$2 != source['height']) {
          throw ArgumentError('Source was not prepared by this adapter');
        }
        _validateRequest(params, dimensions);
        final bytes = await File.fromUri(Uri.parse(uri)).readAsBytes();
        final result = await Isolate.run(() => _export(bytes, params));
        final output = _map(params['output']);
        final file = await _write(result, output['fileType'] as String);
        return {
          'tempFilePath': file.path,
          'width': output['width'],
          'height': output['height'],
          'fileType': output['fileType'],
        };
      }
      throw UnsupportedError(method);
    } finally {
      _busy = false;
    }
  }

  Future<File> _write(Uint8List bytes, String extension) async {
    if (_disposed) throw StateError('Image editor adapter is disposed');
    final directory = await _directory;
    final file = File('${directory.path}/${++_sequence}.$extension');
    await file.writeAsBytes(bytes, flush: true);
    if (_disposed) {
      await file.delete();
      throw StateError('Image editor adapter is disposed');
    }
    _owned.add(file.path);
    return file;
  }

  /// Only files created by this adapter may be deleted. Source user files are untouched.
  Future<void> release(String uri) async {
    final file = uri.startsWith('file:')
        ? File.fromUri(Uri.parse(uri))
        : File(uri);
    if (!_owned.remove(file.path)) return;
    _sources.remove(file.uri.toString());
    if (await file.exists()) await file.delete();
  }

  /// Call when the host owner is destroyed; persist confirmed results before disposal.
  Future<void> dispose() async {
    _disposed = true;
    for (final uri in _owned.toList()) {
      await release(uri);
    }
    final directory = await _directory;
    // Do not recursively delete a directory while a worker may still finish writing.
    try {
      await directory.delete();
    } on FileSystemException {
      /* active request cleans its file */
    }
  }
}

Map<String, dynamic> _map(dynamic value) {
  if (value is! Map) throw ArgumentError('Invalid image editor request');
  return Map<String, dynamic>.from(value);
}

(Uint8List, int, int) _prepare(Uint8List bytes) {
  final decoder = img.findDecoderForData(bytes);
  if (decoder == null ||
      ![
        img.ImageFormat.jpg,
        img.ImageFormat.png,
        img.ImageFormat.webp,
        img.ImageFormat.gif,
      ].contains(decoder.format)) {
    throw ArgumentError('Only PNG/JPEG/WebP/GIF images are supported');
  }
  final info = decoder.startDecode(bytes);
  if (info == null ||
      info.width <= 0 ||
      info.height <= 0 ||
      info.width * info.height > 24000000) {
    throw ArgumentError('Invalid image or image exceeds 24 megapixels');
  }
  final decoded = decoder.decodeFrame(0);
  if (decoded == null) throw ArgumentError('Image decoding failed');
  // Always produce a static, orientation-normalized preview and export source.
  final image = img.bakeOrientation(decoded);
  return (img.encodePng(image), image.width, image.height);
}

void _validateRequest(Map<String, dynamic> request, (int, int) dimensions) {
  final rotation = request['rotation'];
  if (request['version'] != 1 ||
      ![0, 90, 180, 270].contains(rotation) ||
      request['flipX'] is! bool ||
      request['flipY'] is! bool) {
    throw ArgumentError('Unsupported edit operation');
  }
  final crop = _map(request['crop']), output = _map(request['output']);
  final width = (rotation as int) % 180 == 0 ? dimensions.$1 : dimensions.$2;
  final height = rotation % 180 == 0 ? dimensions.$2 : dimensions.$1;
  for (final key in ['x', 'y', 'width', 'height']) {
    if (crop[key] is! num || !(crop[key] as num).isFinite)
      throw ArgumentError('Invalid crop');
  }
  if (crop['x'] < 0 ||
      crop['y'] < 0 ||
      crop['width'] <= 0 ||
      crop['height'] <= 0 ||
      crop['x'] + crop['width'] > width + 0.00001 ||
      crop['y'] + crop['height'] > height + 0.00001) {
    throw ArgumentError('Crop is outside the rotated image');
  }
  if (output['width'] is! int ||
      output['height'] is! int ||
      output['width'] < 1 ||
      output['height'] < 1 ||
      output['width'] > 4096 ||
      output['height'] > 4096 ||
      !['png', 'jpg'].contains(output['fileType']) ||
      output['quality'] is! num ||
      !(output['quality'] as num).isFinite ||
      output['quality'] < 0 ||
      output['quality'] > 1) {
    throw ArgumentError('Invalid output options');
  }
}

Uint8List _export(Uint8List bytes, Map<String, dynamic> request) {
  var image = img.decodePng(bytes)!;
  final rotation = request['rotation'] as int;
  if (rotation != 0) image = img.copyRotate(image, angle: rotation);
  if (request['flipX'] == true) image = img.flipHorizontal(image);
  if (request['flipY'] == true) image = img.flipVertical(image);
  final crop = _map(request['crop']), output = _map(request['output']);
  // Sample the same fractional rectangle as Canvas (pixel centers), avoiding
  // different integer rounding after zoom, rotation or non-square cropping.
  final result = img.Image(
    width: output['width'] as int,
    height: output['height'] as int,
    numChannels: 4,
  );
  for (var y = 0; y < result.height; y++) {
    final sy =
        (crop['y'] as num).toDouble() +
        (y + 0.5) * crop['height'] / result.height -
        0.5;
    for (var x = 0; x < result.width; x++) {
      final sx =
          (crop['x'] as num).toDouble() +
          (x + 0.5) * crop['width'] / result.width -
          0.5;
      final pixel = image.getPixelInterpolate(
        sx.toDouble().clamp(0, image.width - 1),
        sy.toDouble().clamp(0, image.height - 1),
        interpolation: img.Interpolation.linear,
      );
      result.setPixelRgba(x, y, pixel.r, pixel.g, pixel.b, pixel.a);
    }
  }
  if (output['fileType'] == 'png') return img.encodePng(result);
  final opaque = img.Image(
    width: result.width,
    height: result.height,
    numChannels: 3,
  );
  img.fill(opaque, color: img.ColorRgb8(255, 255, 255));
  img.compositeImage(opaque, result);
  return img.encodeJpg(
    opaque,
    quality: ((output['quality'] as num) * 100).round(),
  );
}
