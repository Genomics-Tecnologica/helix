import 'package:flutter/material.dart';

import '../features/foundation/foundation_page.dart';
import 'theme/app_theme.dart';

class HelixApp extends StatelessWidget {
  const HelixApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Helix',
      theme: AppTheme.light,
      darkTheme: AppTheme.dark,
      themeMode: ThemeMode.system,
      home: const FoundationPage(),
    );
  }
}
