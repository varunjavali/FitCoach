import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../services/dashboard_service.dart';
import '../../services/client_service.dart';
import '../../models/client_model.dart';

import '../progress/progress_client_list_screen.dart';
import '../workouts/client_workout_list_screen.dart';
import '../diet/client_diet_list_screen.dart';
import '../clients/client_list_screen.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  // Trainer info
  String trainerName = "";

  // Stats
  int totalClients = 0;
  int activeMembers = 0;
  int expiringSoon = 0;

  bool isLoading = true;

  final DashboardService dashboardService = DashboardService();
  final ClientService clientService = ClientService();

  // List of assigned clients
  List<ClientModel> assignedClients = [];
  bool clientsLoaded = false;

  static const _primaryGreen = Color(0xff1FA35C);
  static const _tealAccent = Color(0xff17A2A0);

  @override
  void initState() {
    super.initState();
    _loadAll();
  }

  Future<void> _loadAll() async {
    await Future.wait([loadDashboard(), loadClients()]);
  }

  Future<void> loadDashboard() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final token = prefs.getString("token");

      if (token == null) return;

      final data = await dashboardService.getDashboard(token);

      // Try to get trainer name from API response first, fallback to stored prefs
      final apiTrainerName = data["trainerName"] as String?;
      final savedName = prefs.getString("trainerName") ?? "Trainer";

      if (!mounted) return;

      setState(() {
        trainerName = (apiTrainerName?.isNotEmpty == true) ? apiTrainerName! : savedName;
        totalClients = data["totalClients"] ?? 0;
        activeMembers = data["activeMembers"] ?? 0;
        expiringSoon = data["expiringSoon"] ?? 0;
        isLoading = false;
      });
    } catch (e) {
      debugPrint("Dashboard Error: $e");

      // Fallback: load trainer name from prefs
      final prefs = await SharedPreferences.getInstance();
      if (!mounted) return;
      setState(() {
        trainerName = prefs.getString("trainerName") ?? "Trainer";
        isLoading = false;
      });
    }
  }

  Future<void> loadClients() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final token = prefs.getString("token");
      if (token == null) return;

      final clients = await clientService.getClients(token);

      if (!mounted) return;
      setState(() {
        assignedClients = clients;
        clientsLoaded = true;
      });
    } catch (e) {
      debugPrint("Client load error: $e");
      if (!mounted) return;
      setState(() {
        clientsLoaded = true;
      });
    }
  }

  Future<void> logout() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (_) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
        title: const Text("Logout"),
        content: const Text("Are you sure you want to logout?"),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text("Cancel"),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text("Logout", style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    );

    if (confirmed != true) return;

    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();

    if (!mounted) return;
    Navigator.pushNamedAndRemoveUntil(context, "/login", (route) => false);
  }

  Future<void> openClients() async {
    await Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const ClientListScreen()),
    );
    _loadAll();
  }

  Widget _statCard({
    required String title,
    required String value,
    required IconData icon,
    required Color color,
  }) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 18, horizontal: 12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(18),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(.05),
              blurRadius: 12,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Column(
          children: [
            Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: color.withOpacity(.12),
              ),
              child: Icon(icon, color: color, size: 20),
            ),
            const SizedBox(height: 10),
            Text(value,
                style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
            const SizedBox(height: 4),
            Text(title,
                textAlign: TextAlign.center,
                style: const TextStyle(color: Colors.grey, fontSize: 12)),
          ],
        ),
      ),
    );
  }

  Widget _actionButton({
    required IconData icon,
    required String title,
    required VoidCallback onTap,
    Color color = _primaryGreen,
  }) {
    return InkWell(
      borderRadius: BorderRadius.circular(16),
      onTap: onTap,
      child: Container(
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(.05),
              blurRadius: 10,
              offset: const Offset(0, 3),
            ),
          ],
        ),
        padding: const EdgeInsets.symmetric(vertical: 14),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: color.withOpacity(.12),
              ),
              child: Icon(icon, color: color, size: 22),
            ),
            const SizedBox(height: 10),
            Text(title,
                style:
                    const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
          ],
        ),
      ),
    );
  }

  Widget _clientsSection() {
    if (!clientsLoaded) {
      return const Center(
        child: Padding(
          padding: EdgeInsets.all(16),
          child: CircularProgressIndicator(),
        ),
      );
    }

    if (assignedClients.isEmpty) {
      return Container(
        margin: const EdgeInsets.symmetric(horizontal: 16),
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(.04),
              blurRadius: 10,
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: Colors.orange.withOpacity(.12),
              ),
              child: const Icon(Icons.people_outline, color: Colors.orange, size: 24),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text("No Clients Assigned",
                      style: GoogleFonts.poppins(
                          fontWeight: FontWeight.w600, fontSize: 15)),
                  const SizedBox(height: 4),
                  Text("Ask your gym admin to assign clients to you.",
                      style: TextStyle(color: Colors.grey.shade600, fontSize: 13)),
                ],
              ),
            ),
          ],
        ),
      );
    }

    // Show first 3 clients as a preview
    final preview = assignedClients.take(3).toList();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 10),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text("My Clients",
                  style: GoogleFonts.poppins(
                      fontWeight: FontWeight.bold, fontSize: 16)),
              TextButton(
                onPressed: openClients,
                child: Text("View All (${assignedClients.length})",
                    style: TextStyle(color: _tealAccent)),
              ),
            ],
          ),
        ),
        ...preview.map((c) => _clientTile(c)),
      ],
    );
  }

  Widget _clientTile(ClientModel client) {
    return InkWell(
      onTap: () => Navigator.pushNamed(context, "/client/details", arguments: client),
      child: Container(
        margin: const EdgeInsets.fromLTRB(16, 0, 16, 10),
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(14),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(.04),
              blurRadius: 8,
              offset: const Offset(0, 3),
            ),
          ],
        ),
        child: Row(
          children: [
            CircleAvatar(
              radius: 22,
              backgroundColor: _primaryGreen.withOpacity(.12),
              child: Text(
                client.name.isNotEmpty ? client.name[0].toUpperCase() : "?",
                style: TextStyle(
                    color: _primaryGreen, fontWeight: FontWeight.bold, fontSize: 18),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(client.name,
                      style: const TextStyle(fontWeight: FontWeight.w600)),
                  if (client.goal != null && client.goal!.isNotEmpty)
                    Text("🎯 ${client.goal}",
                        style: TextStyle(
                            color: Colors.grey.shade600, fontSize: 12)),
                  Text("📞 ${client.phone}",
                      style:
                          TextStyle(color: Colors.grey.shade600, fontSize: 12)),
                ],
              ),
            ),
            const Icon(Icons.chevron_right, color: Colors.grey),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (isLoading) {
      return const Scaffold(
          body: Center(child: CircularProgressIndicator()));
    }

    return Scaffold(
      backgroundColor: const Color(0xffF5F7FA),
      appBar: AppBar(
        title: Text(
          "FitCoach",
          style: GoogleFonts.poppins(fontWeight: FontWeight.bold),
        ),
        backgroundColor: Colors.transparent,
        foregroundColor: Colors.white,
        elevation: 0,
        flexibleSpace: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [_primaryGreen, _tealAccent],
            ),
          ),
        ),
        actions: [
          IconButton(onPressed: logout, icon: const Icon(Icons.logout)),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _loadAll,
        child: ListView(
          padding: EdgeInsets.zero,
          children: [
            // -----------------------------------------------
            // Header
            // -----------------------------------------------
            Container(
              width: double.infinity,
              padding: const EdgeInsets.fromLTRB(20, 10, 20, 36),
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [_primaryGreen, _tealAccent],
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    "Welcome back 👋",
                    style: TextStyle(
                      color: Colors.white.withOpacity(.85),
                      fontSize: 14,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    trainerName,
                    style: GoogleFonts.poppins(
                      color: Colors.white,
                      fontSize: 24,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
            ),

            // -----------------------------------------------
            // Stat cards
            // -----------------------------------------------
            Transform.translate(
              offset: const Offset(0, -22),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Row(
                  children: [
                    _statCard(
                      title: "Assigned Clients",
                      value: totalClients.toString(),
                      icon: Icons.people,
                      color: Colors.blue,
                    ),
                    const SizedBox(width: 12),
                    _statCard(
                      title: "Active Members",
                      value: activeMembers.toString(),
                      icon: Icons.verified,
                      color: _primaryGreen,
                    ),
                    const SizedBox(width: 12),
                    _statCard(
                      title: "Expiring Soon",
                      value: expiringSoon.toString(),
                      icon: Icons.schedule,
                      color: Colors.orange,
                    ),
                  ],
                ),
              ),
            ),

            // -----------------------------------------------
            // Quick Actions (no Payment, no Statistics)
            // -----------------------------------------------
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Transform.translate(
                    offset: const Offset(0, -10),
                    child: Text(
                      "Quick Actions",
                      style: GoogleFonts.poppins(
                          fontSize: 17, fontWeight: FontWeight.bold),
                    ),
                  ),
                  const SizedBox(height: 8),
                  GridView.count(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    crossAxisCount: 3,
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                    childAspectRatio: 0.95,
                    children: [
                      _actionButton(
                        icon: Icons.people,
                        title: "Clients",
                        onTap: openClients,
                        color: _primaryGreen,
                      ),
                      _actionButton(
                        icon: Icons.fitness_center,
                        title: "Workouts",
                        color: Colors.deepOrange,
                        onTap: () {
                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) =>
                                  ClientWorkoutListScreen(client: null),
                            ),
                          );
                        },
                      ),
                      _actionButton(
                        icon: Icons.restaurant,
                        title: "Diets",
                        color: Colors.teal,
                        onTap: () {
                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) =>
                                  ClientDietListScreen(client: null),
                            ),
                          );
                        },
                      ),
                      _actionButton(
                        icon: Icons.show_chart,
                        title: "Progress",
                        color: Colors.purple,
                        onTap: () {
                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) =>
                                  const ProgressClientListScreen(),
                            ),
                          );
                        },
                      ),
                    ],
                  ),
                ],
              ),
            ),

            // -----------------------------------------------
            // Assigned Clients section
            // -----------------------------------------------
            const SizedBox(height: 4),
            _clientsSection(),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }
}
