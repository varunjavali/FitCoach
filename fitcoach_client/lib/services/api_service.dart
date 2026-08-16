import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../config/api_constants.dart';
import '../screens/auth/login_screen.dart';

/// Global navigator key for navigation without BuildContext
final GlobalKey<NavigatorState> navigatorKey = GlobalKey<NavigatorState>();

class ApiService {
  static final Dio dio = Dio(
    BaseOptions(
      baseUrl: ApiConstants.baseUrl,
      headers: {
        "Content-Type": "application/json",
      },
    ),
  )..interceptors.add(
      InterceptorsWrapper(
        onError: (DioException error, ErrorInterceptorHandler handler) async {
          if (error.response?.statusCode == 401) {
            // Clear stored session from SharedPreferences
            final prefs = await SharedPreferences.getInstance();
            await prefs.remove('clientToken');
            await prefs.remove('clientId');
            await prefs.remove('clientName');
            await prefs.remove('clientEmail');

            // Navigate to LoginScreen and clear navigation stack
            if (navigatorKey.currentState != null) {
              navigatorKey.currentState!.pushAndRemoveUntil(
                MaterialPageRoute(builder: (_) => const LoginScreen()),
                (route) => false,
              );
            }
          }
          // Still propagate the error
          handler.next(error);
        },
      ),
    );
}