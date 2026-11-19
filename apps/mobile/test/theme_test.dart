import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:helix_mobile/app/app.dart';
import 'package:helix_mobile/app/theme/app_theme.dart';
import 'package:helix_mobile/app/theme/brand.dart';

void main() {
  test('ações preservam contraste com e sem secundária', () {
    for (final brightness in Brightness.values) {
      for (final color in [
        Colors.white,
        Colors.black,
        Colors.yellow,
        demoBrand.primary,
      ]) {
        final brand = Brand(id: 'test', displayName: 'Teste', primary: color);
        final scheme = AppTheme.build(brand, brightness).colorScheme;
        expect(scheme.secondary, scheme.primary);
        expect(
          AppTheme.contrast(scheme.primary, scheme.surface),
          greaterThanOrEqualTo(3),
        );
        expect(
          AppTheme.contrast(scheme.primary, scheme.onPrimary),
          greaterThanOrEqualTo(4.5),
        );
      }
      const brand = Brand(
        id: 'other',
        displayName: 'Outra',
        primary: Color(0xff800080),
        secondary: Color(0xff006060),
      );
      final scheme = AppTheme.build(brand, brightness).colorScheme;
      expect(
        AppTheme.contrast(scheme.secondary, scheme.onSecondary),
        greaterThanOrEqualTo(4.5),
      );
    }
  });

  testWidgets('seleção explícita prevalece e permite voltar ao sistema', (
    tester,
  ) async {
    tester.platformDispatcher.platformBrightnessTestValue = Brightness.dark;
    addTearDown(tester.platformDispatcher.clearPlatformBrightnessTestValue);
    await tester.pumpWidget(const HelixApp());
    await tester.tap(find.byType(DropdownButton<ThemeMode>));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Light').last);
    await tester.pumpAndSettle();
    expect(
      Theme.of(tester.element(find.byType(Scaffold))).brightness,
      Brightness.light,
    );
    await tester.tap(find.byType(DropdownButton<ThemeMode>));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Sistema').last);
    await tester.pumpAndSettle();
    expect(
      Theme.of(tester.element(find.byType(Scaffold))).brightness,
      Brightness.dark,
    );
  });

  testWidgets('escala ampliada mantém demonstração sem overflow', (
    tester,
  ) async {
    tester.platformDispatcher.textScaleFactorTestValue = 2;
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    await tester.pumpWidget(const HelixApp());
    await tester.pumpAndSettle();
    expect(find.text('Base de desenvolvimento'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
