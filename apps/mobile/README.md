# Helix Mobile

Aplicação Flutter de gestão e operação, com projetos Android/iOS. A H01 contém somente a tela de fundação e temas Material 3 claro/escuro seguindo o sistema.

Use Flutter 3.47.7 (Dart 3.13.5). A partir desta pasta:

```powershell
flutter pub get
flutter devices
flutter run -d <id-do-dispositivo-Android-ou-iOS>
```

Qualidade:

```powershell
dart format --output=none --set-exit-if-changed lib test
flutter analyze
flutter test
```

Android pode ser verificado com `flutter build apk --debug`. Para iOS, em macOS/Xcode, use `flutter build ios --simulator`. Este projeto não está configurado para publicação; identificadores, ícones e assinatura do template são provisórios.

Consulte [o guia de desenvolvimento](../../docs/desenvolvimento.md) e [as decisões](../../docs/decisoes.md).
