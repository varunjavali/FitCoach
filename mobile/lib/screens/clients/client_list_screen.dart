import 'package:fit_coach/screens/clients/add_client_screen.dart';
import 'package:fit_coach/screens/clients/client_details_screen.dart' show ClientDetailsScreen;
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../models/client_model.dart';
import '../../services/client_service.dart';
import '../../widgets/loading_skeleton.dart';
import '../../widgets/empty_state_widget.dart';
import '../../widgets/error_state_widget.dart';
import '../../widgets/no_search_results_widget.dart';

class ClientListScreen extends StatefulWidget {
  const ClientListScreen({super.key});

  @override
  State<ClientListScreen> createState() => _ClientListScreenState();
}

class _ClientListScreenState extends State<ClientListScreen> {
  final ClientService clientService = ClientService();

  List<ClientModel> clients = [];
  List<ClientModel> filteredClients = [];

  bool loading = true;
  String? fetchError;

  final TextEditingController searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    loadClients();
  }

  Future<void> loadClients() async {
    setState(() {
      loading = true;
      fetchError = null;
    });

    try {
      final prefs = await SharedPreferences.getInstance();
      final token = prefs.getString("token");

      if (token == null) {
        throw Exception("Session expired. Please log in again.");
      }

      final data = await clientService.getClients(token);

      setState(() {
        clients = data;
        filteredClients = data;
        loading = false;
      });
    } catch (e) {
      setState(() {
        fetchError = e.toString();
        loading = false;
      });
    }
  }

  void search(String value) {
    setState(() {
      filteredClients = clients.where((client) {
        return client.name.toLowerCase().contains(value.toLowerCase());
      }).toList();
    });
  }

  Future<void> deleteClient(String id) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final token = prefs.getString("token");

      if (token == null) return;

      await clientService.deleteClient(token, id);
      loadClients();

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Client deleted successfully")),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.toString())),
        );
      }
    }
  }

  void confirmDelete(ClientModel client) {
    showDialog(
      context: context,
      builder: (_) => AlertDialog(
        title: const Text("Delete Client"),
        content: Text("Are you sure you want to delete ${client.name}?"),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text("Cancel"),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: Colors.redAccent),
            onPressed: () {
              Navigator.pop(context);
              deleteClient(client.id);
            },
            child: const Text("Delete"),
          ),
        ],
      ),
    );
  }

  Widget clientCard(ClientModel client) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: ListTile(
        onTap: () async {
          await Navigator.push(
            context,
            MaterialPageRoute(
              builder: (_) => ClientDetailsScreen(client: client),
            ),
          );
          loadClients();
        },
        leading: const CircleAvatar(
          child: Icon(Icons.person),
        ),
        title: Text(
          client.name,
          style: const TextStyle(fontWeight: FontWeight.bold),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text("📞 ${client.phone}"),
            Text("🎯 ${client.goal}"),
            if (client.age != null) Text("Age: ${client.age}"),
          ],
        ),
        trailing: PopupMenuButton<String>(
          onSelected: (value) {
            if (value == "delete") {
              confirmDelete(client);
            }
          },
          itemBuilder: (context) => [
            const PopupMenuItem(
              value: "edit",
              child: Text("Edit"),
            ),
            const PopupMenuItem(
              value: "delete",
              child: Text("Delete"),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Assigned Clients"),
      ),
      floatingActionButton: FloatingActionButton(
        child: const Icon(Icons.add),
        onPressed: () async {
          final result = await Navigator.push(
            context,
            MaterialPageRoute(
              builder: (_) => const AddClientScreen(),
            ),
          );

          if (result == true) {
            loadClients();
          }
        },
      ),
      body: loading
          ? const LoadingSkeletonList(itemCount: 6)
          : fetchError != null
              ? ErrorStateWidget(
                  message: fetchError!,
                  onRetry: loadClients,
                )
              : clients.isEmpty
                  ? EmptyStateWidget(
                      icon: Icons.people_outline,
                      title: "No Clients Assigned Yet",
                      description: "Register new clients to start tracking their workouts, diet, and progress.",
                      actionLabel: "+ Add Client",
                      onAction: () async {
                        final result = await Navigator.push(
                          context,
                          MaterialPageRoute(builder: (_) => const AddClientScreen()),
                        );
                        if (result == true) loadClients();
                      },
                    )
                  : RefreshIndicator(
                      onRefresh: loadClients,
                      child: Column(
                        children: [
                          Padding(
                            padding: const EdgeInsets.all(16),
                            child: TextField(
                              controller: searchController,
                              onChanged: search,
                              decoration: InputDecoration(
                                hintText: "Search client by name…",
                                prefixIcon: const Icon(Icons.search),
                                suffixIcon: searchController.text.isNotEmpty
                                    ? IconButton(
                                        icon: const Icon(Icons.clear),
                                        onPressed: () {
                                          searchController.clear();
                                          search('');
                                        },
                                      )
                                    : null,
                                border: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(12),
                                ),
                              ),
                            ),
                          ),
                          Expanded(
                            child: filteredClients.isEmpty
                                ? NoSearchResultsWidget(
                                    searchTerm: searchController.text,
                                    onClear: () {
                                      searchController.clear();
                                      search('');
                                    },
                                  )
                                : ListView.builder(
                                    padding: const EdgeInsets.symmetric(horizontal: 16),
                                    itemCount: filteredClients.length,
                                    itemBuilder: (_, index) {
                                      return clientCard(filteredClients[index]);
                                    },
                                  ),
                          ),
                        ],
                      ),
                    ),
    );
  }
}