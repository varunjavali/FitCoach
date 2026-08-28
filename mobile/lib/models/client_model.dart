class ClientModel {
  final String id;
  final String name;        // derived from firstName + lastName
  final String email;
  final String phone;
  final int? age;
  final String? gender;
  final double? height;
  final double? weight;
  final String? goal;       // maps to fitnessGoal
  final DateTime? joiningDate;
  final String? medicalHistory;
  final String? notes;
  final String? memberCode;

  // Fees (only present in old Client model)
  final double totalFees;
  final double amountPaid;
  final double balanceDue;
  final String membershipBadge;
  final int membershipDuration;

  // Trainer assignment
  final String? trainerId;
  final String? trainerName;

  ClientModel({
    required this.id,
    required this.name,
    required this.email,
    required this.phone,
    this.age,
    this.gender,
    this.height,
    this.weight,
    this.goal,
    this.joiningDate,
    this.medicalHistory,
    this.notes,
    this.memberCode,
    this.totalFees = 0,
    this.amountPaid = 0,
    this.balanceDue = 0,
    this.membershipBadge = "Basic",
    this.membershipDuration = 1,
    this.trainerId,
    this.trainerName,
  });

  factory ClientModel.fromJson(Map<String, dynamic> json) {
    // Support both old "name" field (Client model) and new "firstName"+"lastName" (Member model)
    final String derivedName = json["name"] as String? ??
        "${json["firstName"] ?? ""} ${json["lastName"] ?? ""}".trim();

    // Support both "goal" (old) and "fitnessGoal" (new Member model)
    final String? derivedGoal =
        json["goal"] as String? ?? json["fitnessGoal"] as String?;

    // Trainer: populated as object or plain ID
    final dynamic assignedTrainer = json["assignedTrainer"];
    String? tId;
    String? tName;
    if (assignedTrainer is Map) {
      tId = assignedTrainer["_id"]?.toString();
      tName = assignedTrainer["fullName"] as String? ??
          "${assignedTrainer["firstName"] ?? ""} ${assignedTrainer["lastName"] ?? ""}".trim();
      if (tName!.isEmpty) tName = null;
    } else if (assignedTrainer is String) {
      tId = assignedTrainer;
    }

    // Fallback to legacy fields
    tId ??= json["trainerId"] as String?;
    tName ??= json["trainerName"] as String?;

    return ClientModel(
      id: json["_id"]?.toString() ?? "",
      name: derivedName.isEmpty ? (json["email"] ?? "Unknown") : derivedName,
      email: json["email"] as String? ?? "",
      phone: json["phone"] as String? ?? "",
      age: json["age"] as int?,
      gender: json["gender"] as String?,
      height: json["height"] == null ? null : (json["height"] as num).toDouble(),
      weight: json["weight"] == null ? null : (json["weight"] as num).toDouble(),
      goal: derivedGoal,
      joiningDate: json["joiningDate"] != null
          ? DateTime.tryParse(json["joiningDate"])
          : (json["createdAt"] != null ? DateTime.tryParse(json["createdAt"]) : null),
      medicalHistory: json["medicalHistory"] as String? ?? json["medicalNotes"] as String?,
      notes: json["notes"] as String?,
      memberCode: json["memberCode"] as String?,
      totalFees: json["totalFees"] == null ? 0 : (json["totalFees"] as num).toDouble(),
      amountPaid: json["amountPaid"] == null ? 0 : (json["amountPaid"] as num).toDouble(),
      balanceDue: json["balanceDue"] == null ? 0 : (json["balanceDue"] as num).toDouble(),
      membershipBadge: json["membershipBadge"] as String? ?? "Basic",
      membershipDuration: json["membershipDuration"] as int? ?? 1,
      trainerId: tId,
      trainerName: tName,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      "notes": notes,
      "height": height,
      "weight": weight,
      "fitnessGoal": goal,
    };
  }
}
