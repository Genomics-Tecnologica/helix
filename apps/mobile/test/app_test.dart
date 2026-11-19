import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:helix_mobile/app/app.dart';

void main() {
  for (final brightness in Brightness.values) {
    testWidgets('inicializa e renderiza com tema ${brightness.name}', (
      tester,
    ) async {
      tester.platformDispatcher.platformBrightnessTestValue = brightness;
      addTearDown(tester.platformDispatcher.clearPlatformBrightnessTestValue);

      await tester.pumpWidget(const HelixApp());

      expect(find.text('Helix'), findsOneWidget);
      expect(find.text('Base de desenvolvimento'), findsOneWidget);
      final context = tester.element(find.byType(Scaffold));
      expect(Theme.of(context).brightness, brightness);
      expect(Theme.of(context).useMaterial3, isTrue);
      expect(tester.takeException(), isNull);
    });
  }
}
