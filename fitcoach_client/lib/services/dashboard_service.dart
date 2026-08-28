import 'package:dio/dio.dart';

import '../models/dashboard_model.dart';
import '../models/banner_model.dart';
import 'api_service.dart';

class DashboardService {
  Future<DashboardModel> getDashboard(String token) async {
    final response = await ApiService.dio.get(
      "/client-dashboard",
      options: Options(
        headers: {
          "Authorization": "Bearer $token",
        },
      ),
    );

    return DashboardModel.fromJson(response.data);
  }

  Future<List<GymBannerModel>> getGymBanners(String token) async {
    try {
      final response = await ApiService.dio.get(
        "/gym/banners/client-banners",
        options: Options(
          headers: {
            "Authorization": "Bearer $token",
          },
        ),
      );

      if (response.data is List) {
        return (response.data as List)
            .map((json) => GymBannerModel.fromJson(json))
            .toList();
      }
      return [];
    } catch (_) {
      return [];
    }
  }
}