import 'membership_model.dart';

class DashboardModel {
  final Client client;
  final TodayWorkout? todayWorkout;
  final TodayDiet? todayDiet;
  final MembershipModel? membership;
  final String today;
  final List<dynamic> notifications;
  final dynamic upcomingSession;

  DashboardModel({
    required this.client,
    this.todayWorkout,
    this.todayDiet,
    this.membership,
    required this.today,
    required this.notifications,
    this.upcomingSession,
  });

  factory DashboardModel.fromJson(Map<String, dynamic> json) {
    final data = json["data"] ?? json;
    return DashboardModel(
      client: Client.fromJson(data["member"]),
      todayWorkout: data["todayWorkout"] == null
          ? null
          : TodayWorkout.fromJson(data["todayWorkout"]),
      todayDiet: data["todayDiet"] == null
          ? null
          : TodayDiet.fromJson(data["todayDiet"]),
      membership: data["membership"] == null
          ? null
          : MembershipModel.fromJson(data["membership"]),
      today: data["today"] ?? "",
      notifications: data["notifications"] ?? [],
      upcomingSession: data["upcomingSession"],
    );
  }
}

class Client {
  final String id;
  final String memberCode;
  final String name;
  final String firstName;
  final String lastName;
  final String email;
  final String phone;
  final int age;
  final String gender;
  final double height;
  final double weight;
  final String goal;
  final DateTime? joiningDate;
  final String? profileImage;

  final double totalFees;
  final double amountPaid;
  final double balanceDue;

  Client({
    required this.id,
    required this.memberCode,
    required this.name,
    required this.firstName,
    required this.lastName,
    required this.email,
    required this.phone,
    required this.age,
    required this.gender,
    required this.height,
    required this.weight,
    required this.goal,
    required this.totalFees,
    required this.amountPaid,
    required this.balanceDue,
    this.joiningDate,
    this.profileImage,
  });

  factory Client.fromJson(Map<String, dynamic> json) {
    return Client(
      id: json["_id"]?.toString() ??
          json["id"]?.toString() ??
          "",
      memberCode: json["memberCode"] ?? "",
      name: json["name"] ?? "",
      firstName: json["firstName"] ?? "",
      lastName: json["lastName"] ?? "",
      email: json["email"] ?? "",
      phone: json["phone"] ?? "",
      age: json["age"] ?? 0,
      gender: json["gender"] ?? "",
      height: (json["height"] ?? 0).toDouble(),
      weight: (json["weight"] ?? 0).toDouble(),
      goal: json["goal"] ?? "",
      totalFees: 0, // Not in member object, will come from membership
      amountPaid: 0,
      balanceDue: 0,
      joiningDate: json["joiningDate"] == null
          ? null
          : DateTime.tryParse(json["joiningDate"]),
      profileImage: json["profileImage"],
    );
  }
}

class TodayWorkout {
  final String id;
  final String title;
  final int exerciseCount;

  TodayWorkout({
    required this.id,
    required this.title,
    required this.exerciseCount,
  });

  factory TodayWorkout.fromJson(Map<String, dynamic> json) {
    return TodayWorkout(
      id: json["_id"]?.toString() ??
          json["id"]?.toString() ??
          "",
      title: json["title"] ?? "",
      exerciseCount: json["exerciseCount"] ?? 0,
    );
  }
}

class TodayDiet {
  final String id;
  final String title;
  final int calories;

  TodayDiet({
    required this.id,
    required this.title,
    required this.calories,
  });

  factory TodayDiet.fromJson(Map<String, dynamic> json) {
    return TodayDiet(
      id: json["_id"]?.toString() ??
          json["id"]?.toString() ??
          "",
      title: json["title"] ?? "",
      calories: json["calories"] ?? 0,
    );
  }
}
