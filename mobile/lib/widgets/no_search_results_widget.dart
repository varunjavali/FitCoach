import 'package:flutter/material.dart';

class NoSearchResultsWidget extends StatelessWidget {
  final String searchTerm;
  final VoidCallback? onClear;

  const NoSearchResultsWidget({
    Key? key,
    required this.searchTerm,
    this.onClear,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.search_off_rounded, size: 64, color: Colors.white38),
            const SizedBox(height: 16),
            const Text(
              'No Results Found',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white),
            ),
            const SizedBox(height: 8),
            Text(
              'We couldn\'t find anything matching "$searchTerm".',
              style: const TextStyle(fontSize: 14, color: Colors.white70),
              textAlign: TextAlign.center,
            ),
            if (onClear != null) ...[
              const SizedBox(height: 24),
              TextButton(
                onPressed: onClear,
                child: const Text('Clear Search Filter', style: TextStyle(color: Color(0xFF00D4AA))),
              ),
            ]
          ],
        ),
      ),
    );
  }
}
