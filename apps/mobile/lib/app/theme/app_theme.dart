import 'package:flutter/material.dart';

import 'brand.dart';

abstract final class AppTheme {
  static double contrast(Color a, Color b) {
    final x = a.computeLuminance();
    final y = b.computeLuminance();
    return x > y ? (x + .05) / (y + .05) : (y + .05) / (x + .05);
  }

  static ThemeData build(Brand brand, Brightness brightness) {
    final dark = brightness == Brightness.dark;
    final surface = Color(dark ? 0xff18191b : 0xffffffff);
    final text = Color(dark ? 0xfff4f4f5 : 0xff202124);
    Color onAction(Color color) =>
        contrast(color, Colors.white) >= 4.5 ? Colors.white : Colors.black;
    final primary = brand.primary;
    final secondary = brand.secondary ?? brand.primary;
    final scheme =
        ColorScheme.fromSeed(
          seedColor: brand.primary,
          brightness: brightness,
        ).copyWith(
          primary: primary,
          onPrimary: onAction(primary),
          primaryContainer: surface,
          onPrimaryContainer: text,
          secondary: secondary,
          onSecondary: onAction(secondary),
          secondaryContainer: surface,
          onSecondaryContainer: text,
          tertiary: secondary,
          onTertiary: onAction(secondary),
          tertiaryContainer: surface,
          onTertiaryContainer: text,
          surface: surface,
          onSurface: text,
          onSurfaceVariant: Color(dark ? 0xffbfc1c7 : 0xff53565c),
          surfaceDim: Color(dark ? 0xff101113 : 0xffe4e4e7),
          surfaceBright: Color(dark ? 0xff303135 : 0xffffffff),
          surfaceContainerLowest: Color(dark ? 0xff101113 : 0xffffffff),
          surfaceContainerLow: surface,
          surfaceContainer: Color(dark ? 0xff202124 : 0xfff4f4f5),
          surfaceContainerHigh: Color(dark ? 0xff28292c : 0xffededee),
          surfaceContainerHighest: Color(dark ? 0xff303135 : 0xffe4e4e7),
          surfaceTint: Colors.transparent,
          outline: Color(dark ? 0xff92949a : 0xff75777d),
          outlineVariant: Color(dark ? 0xff92949a : 0xff75777d),
          inverseSurface: text,
          onInverseSurface: surface,
          inversePrimary: secondary,
        );
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      // A borda delimita a ação mesmo quando a marca se confunde com a superfície.
      filledButtonTheme: FilledButtonThemeData(
        style: ButtonStyle(
          side: WidgetStatePropertyAll(BorderSide(color: scheme.outline)),
        ),
      ),
      // Controles sobre fundo neutro não usam a marca como texto/foco.
      inputDecorationTheme: InputDecorationThemeData(
        floatingLabelStyle: TextStyle(color: text),
        focusedBorder: UnderlineInputBorder(
          borderSide: BorderSide(color: text, width: 2),
        ),
      ),
      textSelectionTheme: TextSelectionThemeData(
        cursorColor: text,
        selectionColor: text.withValues(alpha: .25),
        selectionHandleColor: text,
      ),
      scaffoldBackgroundColor: Color(dark ? 0xff101113 : 0xfff4f4f5),
    );
  }
}
