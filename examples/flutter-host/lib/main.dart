import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:lynx_view/lynx_view.dart';
import 'bundle_loader.dart';
import 'ui_environment.dart';

void main() => runApp(const MaterialApp(home: DaisuPage()));

class DaisuPage extends StatefulWidget {
  const DaisuPage({super.key});
  @override
  State<DaisuPage> createState() => _DaisuPageState();
}

class _DaisuPageState extends State<DaisuPage> {
  LynxViewController? _controller;
  LoadedBundle? _bundle;
  String? _error;
  bool _loading = true;
  int _attempt = 0;
  bool _started = false;
  Size? _viewport;
  Map<String, dynamic>? _environment;
  String? _lastEnvironment;
  bool _environmentScheduled = false;
  bool _environmentSending = false;
  int _environmentHandshake = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_started) {
      _started = true;
      unawaited(_load());
    }
  }

  // Coalesce MediaQuery/LayoutBuilder changes until native layout is complete.
  // Resizing keeps the controller, route, form drafts and downloaded Bundle.
  void _scheduleEnvironment(MediaQueryData media, Size viewport) {
    _viewport = viewport;
    _environment = uiEnvironment(media, viewport);
    if (_environmentScheduled) return;
    _environmentScheduled = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _environmentScheduled = false;
      if (mounted) unawaited(_sendEnvironment());
    });
  }

  Future<void> _sendEnvironment() async {
    if (_environmentSending || _loading) return;
    _environmentSending = true;
    try {
      while (mounted &&
          !_loading &&
          _controller != null &&
          _environment != null) {
        final controller = _controller!;
        final snapshot = _environment!;
        final encoded = jsonEncode(snapshot);
        final handshake = _environmentHandshake;
        if (encoded == _lastEnvironment) break;
        await controller.sendEvent('daisu.environment.changed', snapshot);
        if (controller != _controller) break;
        // A ready message can arrive while the onLoadSuccess send is in
        // flight. Do not let that older send swallow the requested replay.
        _lastEnvironment = handshake == _environmentHandshake ? encoded : null;
      }
    } catch (error, stack) {
      FlutterError.reportError(
        FlutterErrorDetails(exception: error, stack: stack),
      );
    } finally {
      _environmentSending = false;
    }
  }

  Future<void> _load() async {
    final attempt = ++_attempt;
    final oldController = _controller;
    final oldBundle = _bundle;
    setState(() {
      _controller = null;
      _bundle = null;
      _loading = true;
      _error = null;
      _lastEnvironment = null;
    });
    await oldController?.dispose();
    await oldBundle?.close();
    LoadedBundle? next;
    try {
      const address = String.fromEnvironment('LYNX_MANIFEST_URL');
      if (address.isEmpty) throw StateError('请设置 LYNX_MANIFEST_URL');
      next = await BundleLoader().load(Uri.parse(address));
      if (!mounted || attempt != _attempt) {
        await next.close();
        return;
      }
      final media = MediaQuery.of(context);
      final controller = LynxViewController(
        templateUrl: next.templateUrl,
        initData: {
          'theme': media.platformBrightness == Brightness.dark
              ? 'dark'
              : 'light',
          ...uiEnvironment(media, _viewport ?? media.size),
          'environmentBridge': 'flutter',
        },
        onLoadSuccess: () {
          if (mounted && attempt == _attempt) {
            setState(() => _loading = false);
            unawaited(_sendEnvironment());
          }
        },
        onLoadError: (error) {
          if (mounted && attempt == _attempt)
            setState(() {
              _loading = false;
              _error = '${error.code}: ${error.message}';
            });
        },
      );
      controller.addJavaScriptChannel(
        'daisu.environment.ready',
        onMessageReceived: (_) {
          if (!mounted || attempt != _attempt) return;
          _environmentHandshake++;
          _lastEnvironment = null;
          unawaited(_sendEnvironment());
        },
      );
      setState(() {
        _bundle = next;
        _controller = controller;
      });
    } catch (error) {
      await next?.close();
      if (mounted && attempt == _attempt)
        setState(() {
          _loading = false;
          _error = error.toString();
        });
    }
  }

  @override
  void dispose() {
    _attempt++;
    final controller = _controller;
    final bundle = _bundle;
    unawaited(() async {
      await controller?.dispose();
      await bundle?.close();
    }());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Daisu UI')),
    body: LayoutBuilder(
      builder: (context, constraints) {
        _scheduleEnvironment(MediaQuery.of(context), constraints.biggest);
        return Stack(
          children: [
            if (_controller != null)
              Positioned.fill(
                child: LynxView(
                  key: ValueKey(_controller),
                  controller: _controller!,
                  gestureRecognizers: {
                    Factory<OneSequenceGestureRecognizer>(
                      () => EagerGestureRecognizer(),
                    ),
                  },
                ),
              ),
            if (_loading) const Center(child: CircularProgressIndicator()),
            if (_error != null)
              Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Padding(
                      padding: const EdgeInsets.all(16),
                      child: Text(_error!),
                    ),
                    FilledButton(
                      onPressed: () => unawaited(_load()),
                      child: const Text('重试'),
                    ),
                  ],
                ),
              ),
          ],
        );
      },
    ),
  );
}
