import 'package:dio/dio.dart';

import '../models/dashboard_model.dart';
import 'auth_services.dart';

class DashboardService {
  final AuthService _authService = AuthService();

  Future<DashboardModel> getDashboard(
    String token,
  ) async {
    final response = await _authService.getMemberDashboard(token);

    return DashboardModel.fromJson(response);
  }
}
