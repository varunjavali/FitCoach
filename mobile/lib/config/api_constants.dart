import 'dart:io';
import 'package:flutter/foundation.dart';

class ApiConstants {
  static String get baseUrl {
    if (kIsWeb) return "http://localhost:5000/api";
    if (Platform.isAndroid) return "http://10.0.2.2:5000/api";
    return "http://localhost:5000/api";
  }

  static String get mediaBaseUrl {
    if (kIsWeb) return "http://localhost:5000";
    if (Platform.isAndroid) return "http://10.0.2.2:5000";
    return "http://localhost:5000";
  }
}

// class ApiConstants {
//   // Render cloud server
//   static const String baseUrl =
//       "https://fitcoach-backend-e9bp.onrender.com/api";
//
//   static const String mediaBaseUrl =
//       "https://fitcoach-backend-e9bp.onrender.com";
// }