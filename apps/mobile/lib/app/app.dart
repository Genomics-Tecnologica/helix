import 'package:flutter/material.dart';

import '../features/foundation/foundation_page.dart';
import 'theme/app_theme.dart';
import 'theme/brand.dart';

class HelixApp extends StatefulWidget {
  const HelixApp({super.key, this.brand = demoBrand});
  final Brand brand;
  @override
  State<HelixApp> createState() => _HelixAppState();
}

class _HelixAppState extends State<HelixApp> {
  ThemeMode mode = ThemeMode.system;
  @override
  Widget build(BuildContext context) => MaterialApp(
    title: widget.brand.displayName,
    theme: AppTheme.build(widget.brand, Brightness.light),
    darkTheme: AppTheme.build(widget.brand, Brightness.dark),
    themeMode: mode,
    home: FoundationPage(
      brandName: widget.brand.displayName,
      hasSecondary: widget.brand.secondary != null,
      mode: mode,
      onModeChanged: (value) => setState(() => mode = value),
    ),
  );
}
