import 'package:dio/dio.dart';
import 'api_service.dart';
import '../models/workout_model.dart';

class WorkoutService {
  Future<Map<String, dynamic>> getMyWorkouts(
    String token,
  ) async {
    try {
      final response = await ApiService.dio.get(
        "/client-workouts",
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
            "Failed to load workouts",
      );
    }
  }
}
