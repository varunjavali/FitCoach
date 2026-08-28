import 'package:dio/dio.dart';
import 'api_service.dart';
import '../models/diet_model.dart';

class DietService {
  Future<Map<String, dynamic>> getMyDiets(
    String token,
  ) async {
    try {
      final response = await ApiService.dio.get(
        "/client-diets",
        options: Options(
          headers: {
            "Authorization": "Bearer $token",
          },
        ),
      );

      return response.data;
    } on DioException catch (e) {
      throw Exception(
        e.response?.data["message"] ??
            "Failed to load diets",
      );
    }
  }
}
