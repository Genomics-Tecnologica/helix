import 'package:flutter/material.dart';

class FoundationPage extends StatelessWidget {
  const FoundationPage({
    super.key,
    required this.brandName,
    required this.hasSecondary,
    required this.mode,
    required this.onModeChanged,
  });
  final String brandName;
  final bool hasSecondary;
  final ThemeMode mode;
  final ValueChanged<ThemeMode> onModeChanged;

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(brandName)),
    body: SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Base de desenvolvimento',
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 16),
            const Text('Demonstração técnica de identidade e aparência.'),
            DropdownButton<ThemeMode>(
              value: mode,
              isExpanded: true,
              items: const [
                DropdownMenuItem(
                  value: ThemeMode.system,
                  child: Text('Sistema'),
                ),
                DropdownMenuItem(value: ThemeMode.light, child: Text('Light')),
                DropdownMenuItem(value: ThemeMode.dark, child: Text('Dark')),
              ],
              onChanged: (value) {
                if (value != null) onModeChanged(value);
              },
            ),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Superfície neutra',
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                    Text(
                      hasSecondary ? 'Cor secundária configurada.' : 'Sem cor secundária: ações complementares usam a principal.',
                      style: TextStyle(
                        color: Theme.of(context).colorScheme.onSurfaceVariant,
                      ),
                    ),
                    const TextField(
                      decoration: InputDecoration(
                        labelText: 'Texto de demonstração',
                      ),
                    ),
                    const SizedBox(height: 16),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        FilledButton(
                          onPressed: () {},
                          child: const Text('Ação principal'),
                        ),
                        FilledButton.tonal(
                          onPressed: () {},
                          child: const Text('Ação complementar'),
                        ),
                        const FilledButton(
                          onPressed: null,
                          child: Text('Indisponível'),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    ),
  );
}
