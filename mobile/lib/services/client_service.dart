import 'package:dio/dio.dart';

import '../models/client_model.dart';
import 'api_service.dart';

class ClientService {
  /// Get all members assigned to the logged-in trainer
  Future<List<ClientModel>> getClients(String token) async {
    try {
      final response = await ApiService.dio.get(
        "/members",
        options: Options(
          headers: {
            "Authorization": "Bearer $token",
          },
        ),
      );

      // Backend returns { success, total, page, pages, data: [...] }
      final data = response.data;
      final list = data["data"] ?? data;
      return (list as List).map((e) => ClientModel.fromJson(e)).toList();
    } on DioException catch (e) {
      throw Exception(
        e.response?.data["message"] ?? "Failed to fetch clients",
      );
    }
  }

  /// Get single member
  Future<ClientModel> getClient(
    String token,
    String id,
  ) async {
    try {
      final response = await ApiService.dio.get(
        "/members/$id",
        options: Options(
          headers: {
            "Authorization": "Bearer $token",
          },
        ),
      );

      // Backend returns { success, data: {...} }
      final data = response.data["data"] ?? response.data;
      return ClientModel.fromJson(data);
    } on DioException catch (e) {
      throw Exception(
        e.response?.data["message"] ?? "Failed to fetch client",
      );
    }
  }

  /// Update member (limited fields for trainer)
  Future<ClientModel> updateClient(
    String token,
    String id,
    ClientModel client,
  ) async {
    try {
      final response = await ApiService.dio.put(
        "/members/$id",
        data: client.toJson(),
        options: Options(
          headers: {
            "Authorization": "Bearer $token",
          },
        ),
      );

      final data = response.data["data"] ?? response.data["member"] ?? response.data;
      return ClientModel.fromJson(data);
    } on DioException catch (e) {
      throw Exception(
        e.response?.data["message"] ?? "Failed to update client",
      );
    }
  }
}
