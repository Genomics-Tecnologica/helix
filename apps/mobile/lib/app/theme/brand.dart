import 'package:flutter/material.dart';

class Brand {
  const Brand({
    required this.id,
    required this.displayName,
    required this.primary,
    this.secondary,
  });
  final String id;
  final String displayName;
  final Color primary;
  final Color? secondary;
}

// Demonstração local; não representa identidade definitiva.
const demoBrand = Brand(
  id: 'helix-demo',
  displayName: 'Helix',
  primary: Color(0xff3455db),
);
