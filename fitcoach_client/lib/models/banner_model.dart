class GymBannerModel {
  final String id;
  final String title;
  final String description;
  final String imageUrl;

  GymBannerModel({
    required this.id,
    required this.title,
    required this.description,
    required this.imageUrl,
  });

  factory GymBannerModel.fromJson(Map<String, dynamic> json) {
    return GymBannerModel(
      id: (json['_id'] ?? json['id'])?.toString() ?? '',
      title: json['title']?.toString() ?? '',
      description: json['description']?.toString() ?? '',
      imageUrl: json['imageUrl']?.toString() ?? '',
    );
  }
}
