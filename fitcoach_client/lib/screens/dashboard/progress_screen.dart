import 'dart:convert';
import 'dart:io';
import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:image_picker/image_picker.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../config/api_constants.dart';
import '../../models/progress_model.dart';
import '../../services/progress_service.dart';

class ProgressScreen extends StatefulWidget {
  const ProgressScreen({super.key});

  @override
  State<ProgressScreen> createState() => _ProgressScreenState();
}

class _ProgressScreenState extends State<ProgressScreen> {
  final ProgressService progressService = ProgressService();
  final ImagePicker _picker = ImagePicker();

  List<ProgressModel> entries = [];
  bool loading = true;
  bool isOffline = false;
  String? error;

  static const _cacheKey = "cached_progress";
  static const _pendingKey = "pending_progress";

  //---------------------------------------------------------
  // Theme constants — shared across the app
  //---------------------------------------------------------

  static const _bgGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [
      Color(0xff0F2027),
      Color(0xff203A43),
      Color(0xff2C5364),
    ],
  );

  static final _accent = Colors.greenAccent.shade400;

  @override
  void initState() {
    super.initState();
    loadProgress();
  }

  Future<String?> _getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString("clientToken");
  }

  Future<void> loadProgress() async {
    setState(() {
      loading = true;
      error = null;
    });

    final prefs = await SharedPreferences.getInstance();
    final token = await _getToken();

    if (token == null) {
      setState(() {
        loading = false;
        error = "Login expired";
      });
      return;
    }

    // Flush anything queued from a previous offline session first.
    await _syncPending(token, prefs);

    try {
      final serverEntries = await progressService.getMyProgress(token);

      await prefs.setString(
        _cacheKey,
        jsonEncode(serverEntries.map((e) => e.toJson()).toList()),
      );

      final pending = await _loadPending(prefs);

      setState(() {
        entries = [...pending, ...serverEntries];
        isOffline = false;
        loading = false;
      });
    } catch (e) {
      // Check if it's a 401 error (handled by interceptor)
      if (e.toString().contains('401')) {
        // Don't render anything - interceptor handles redirect
        return;
      }

      // Network failed — fall back to whatever's cached locally.
      final cachedJson = prefs.getString(_cacheKey);
      final pending = await _loadPending(prefs);

      if (cachedJson != null) {
        final cached = (jsonDecode(cachedJson) as List)
            .map((e) => ProgressModel.fromJson(e))
            .toList();

        setState(() {
          entries = [...pending, ...cached];
          isOffline = true;
          loading = false;
        });
      } else {
        setState(() {
          loading = false;
          isOffline = true;
          error = pending.isEmpty
              ? "Could not load progress. Check your connection."
              : null;
          entries = pending;
        });
      }
    }
  }

  Future<List<ProgressModel>> _loadPending(SharedPreferences prefs) async {
    final raw = prefs.getString(_pendingKey);
    if (raw == null) return [];

    return (jsonDecode(raw) as List)
        .map((e) => ProgressModel.fromJson(e).copyWith(isPending: true))
        .toList();
  }


  Future<void> _savePending(
    SharedPreferences prefs,
    List<ProgressModel> pending,
  ) async {
    await prefs.setString(
      _pendingKey,
      jsonEncode(pending.map((e) => e.toJson()).toList()),
    );
  }

  Future<void> _syncPending(String token, SharedPreferences prefs) async {
    final pending = await _loadPending(prefs);
    if (pending.isEmpty) return;

    final stillPending = <ProgressModel>[];

    for (final entry in pending) {
      try {
        await progressService.addProgress(token, entry);
      } catch (_) {
        stillPending.add(entry);
      }
    }

    await _savePending(prefs, stillPending);
  }

  Future<void> _submitEntry({
    required double weight,
    double? height,
    String notes = "",
    String? photoPath,
  }) async {
    final token = await _getToken();
    if (token == null) return;

    final prefs = await SharedPreferences.getInstance();

    String? photoUrl;
    bool photoDroppedOffline = false;

    if (photoPath != null) {
      try {
        final relativeUrl =
            await progressService.uploadPhoto(token, photoPath);
        photoUrl = "${ApiConstants.mediaBaseUrl}$relativeUrl";
      } catch (_) {
        // Photo upload needs a live connection. If it fails, the entry
        // itself still goes through (queued if needed) — just without
        // the photo.
        photoDroppedOffline = true;
      }
    }

    final bmi = (height != null && height > 0)
        ? double.parse(
            (weight / ((height / 100) * (height / 100)))
                .toStringAsFixed(1),
          )
        : 0.0;

    final draft = ProgressModel(
      id: "local_${DateTime.now().millisecondsSinceEpoch}",
      date: DateTime.now(),
      weight: weight,
      height: height ?? 0,
      bmi: bmi,
      notes: notes,
      photo: photoUrl,
    );

    try {
      final saved = await progressService.addProgress(token, draft);

      setState(() {
        entries = [saved, ...entries];
      });

      if (photoDroppedOffline && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              "Entry saved, but the photo couldn't be uploaded — check your connection.",
            ),
          ),
        );
      }
    } catch (_) {
      // Offline — queue it locally and show it immediately as pending.
      final pending = await _loadPending(prefs);
      pending.insert(0, draft);
      await _savePending(prefs, pending);

      setState(() {
        entries = [draft.copyWith(isPending: true), ...entries];
        isOffline = true;
      });

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              "No connection — entry saved locally and will sync automatically.",
            ),
          ),
        );
      }
    }
  }

  //---------------------------------------------------------
  // Themed input decoration for the Add Entry sheet
  //---------------------------------------------------------

  InputDecoration _fieldDecoration(String label) {
    return InputDecoration(
      labelText: label,
      labelStyle: GoogleFonts.poppins(color: Colors.white70),
      filled: true,
      fillColor: Colors.white.withOpacity(.06),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: BorderSide.none,
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: BorderSide(color: Colors.white.withOpacity(.12)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: Colors.greenAccent),
      ),
    );
  }

  void _openAddSheet() {
    final weightController = TextEditingController();
    final heightController = TextEditingController();
    final notesController = TextEditingController();
    String? photoPath;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => Padding(
        padding: EdgeInsets.only(
          bottom: MediaQuery.of(context).viewInsets.bottom,
        ),
        child: ClipRRect(
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 16, sigmaY: 16),
            child: Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [
                    Color(0xff0F2027),
                    Color(0xff203A43),
                    Color(0xff2C5364),
                  ],
                ),
                borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
                border: Border.all(color: Colors.white.withOpacity(.12)),
              ),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      "Log Progress",
                      textAlign: TextAlign.center,
                      style: GoogleFonts.poppins(
                        fontSize: 22,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 20),
                    TextField(
                      controller: weightController,
                      keyboardType: TextInputType.number,
                      style: const TextStyle(color: Colors.white),
                      decoration: _fieldDecoration("Weight (kg) *"),
                    ),
                    const SizedBox(height: 16),
                    TextField(
                      controller: heightController,
                      keyboardType: TextInputType.number,
                      style: const TextStyle(color: Colors.white),
                      decoration: _fieldDecoration("Height (cm) — optional"),
                    ),
                    const SizedBox(height: 16),
                    TextField(
                      controller: notesController,
                      maxLines: 3,
                      style: const TextStyle(color: Colors.white),
                      decoration: _fieldDecoration("Notes (optional)"),
                    ),
                    const SizedBox(height: 20),
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () async {
                              final picked = await _picker.pickImage(
                                source: ImageSource.gallery,
                                maxWidth: 800,
                                imageQuality: 80,
                              );
                              if (picked != null) {
                                setState(() {
                                  photoPath = picked.path;
                                });
                                if (mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(
                                      content: Text("Photo selected"),
                                    ),
                                  );
                                }
                              }
                            },
                            icon: const Icon(Icons.photo_library),
                            label: const Text("Gallery"),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () async {
                              final picked = await _picker.pickImage(
                                source: ImageSource.camera,
                                maxWidth: 800,
                                imageQuality: 80,
                              );
                              if (picked != null) {
                                setState(() {
                                  photoPath = picked.path;
                                });
                                if (mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(
                                      content: Text("Photo captured"),
                                    ),
                                  );
                                }
                              }
                            },
                            icon: const Icon(Icons.camera_alt),
                            label: const Text("Camera"),
                          ),
                        ),
                      ],
                    ),
                    if (photoPath != null) ...[
                      const SizedBox(height: 12),
                      Container(
                        height: 100,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(12),
                          image: DecorationImage(
                            image: FileImage(File(photoPath!)),
                            fit: BoxFit.cover,
                          ),
                        ),
                      ),
                    ],
                    const SizedBox(height: 20),
                    ElevatedButton(
                      onPressed: () {
                        if (weightController.text.trim().isEmpty) return;
                        final weight = double.parse(weightController.text);
                        final height = heightController.text.isEmpty
                            ? null
                            : double.parse(heightController.text);
                        Navigator.pop(context);
                        _submitEntry(
                          weight: weight,
                          height: height,
                          notes: notesController.text,
                          photoPath: photoPath,
                        );
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: _accent,
                        foregroundColor: Colors.black,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                      ),
                      child: Text(
                        "Save Entry",
                        style: GoogleFonts.poppins(
                          fontWeight: FontWeight.bold,
                          fontSize: 16,
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildChart() {
    if (entries.isEmpty) return const SizedBox();

    final validEntries = entries
        .where((e) => e.weight > 0)
        .toList()
      ..sort((a, b) => a.date.compareTo(b.date));

    if (validEntries.length < 2) return const SizedBox();

    final spots = validEntries.asMap().entries.map((entry) {
      return FlSpot(entry.key.toDouble(), entry.value.weight);
    }).toList();

    final minY = validEntries.map((e) => e.weight).reduce((a, b) => a < b ? a : b) - 2;
    final maxY = validEntries.map((e) => e.weight).reduce((a, b) => a > b ? a : b) + 2;

    return Container(
      height: 250,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(20),
        gradient: LinearGradient(
          colors: [
            Colors.white.withOpacity(.08),
            Colors.white.withOpacity(.02),
          ],
        ),
        border: Border.all(color: Colors.white.withOpacity(.12)),
      ),
      child: LineChart(
        LineChartData(
          gridData: FlGridData(
            show: true,
            drawVerticalLine: false,
            horizontalInterval: 2,
            getDrawingHorizontalLine: (value) => FlLine(
              color: Colors.white.withOpacity(.06),
              strokeWidth: 1,
            ),
          ),
          titlesData: FlTitlesData(
            leftTitles: AxisTitles(
              sideTitles: SideTitles(
                showTitles: true,
                interval: 2,
                reservedSize: 42,
                getTitlesWidget: (value, meta) => Text(
                  "${value.toInt()}kg",
                  style: GoogleFonts.poppins(
                    color: Colors.white38,
                    fontSize: 10,
                  ),
                ),
              ),
            ),
            bottomTitles: AxisTitles(
              sideTitles: SideTitles(
                showTitles: true,
                interval: 1,
                reservedSize: 30,
                getTitlesWidget: (value, meta) {
                  if (value < 0 || value >= validEntries.length) {
                    return const SizedBox();
                  }
                  final date = validEntries[value.toInt()].date;
                  return Padding(
                    padding: const EdgeInsets.only(top: 8),
                    child: Text(
                      "${date.day}/${date.month}",
                      style: GoogleFonts.poppins(
                        color: Colors.white38,
                        fontSize: 10,
                      ),
                    ),
                  );
                },
              ),
            ),
            topTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
            rightTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
          ),
          borderData: FlBorderData(show: false),
          minX: 0,
          maxX: (validEntries.length - 1).toDouble(),
          minY: minY,
          maxY: maxY,
          lineBarsData: [
            LineChartBarData(
              spots: spots,
              isCurved: true,
              gradient: LinearGradient(colors: [_accent, Colors.tealAccent]),
              barWidth: 3,
              isStrokeCapRound: true,
              dotData: FlDotData(
                show: true,
                getDotPainter: (spot, percent, barData, index) =>
                    FlDotCirclePainter(
                      radius: 5,
                      color: _accent,
                      strokeWidth: 2,
                      strokeColor: Colors.black,
                    ),
              ),
              belowBarData: BarAreaData(
                show: true,
                gradient: LinearGradient(
                  colors: [
                    _accent.withOpacity(.3),
                    Colors.tealAccent.withOpacity(.05),
                  ],
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPhotoStrip() {
    final photoEntries = entries.where((e) => e.photo != null).toList();
    if (photoEntries.isEmpty) return const SizedBox();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          "Progress Photos",
          style: GoogleFonts.poppins(
            fontWeight: FontWeight.w600,
            fontSize: 15,
            color: Colors.white,
          ),
        ),
        const SizedBox(height: 12),
        SizedBox(
          height: 100,
          child: ListView.builder(
            scrollDirection: Axis.horizontal,
            itemCount: photoEntries.length,
            itemBuilder: (_, index) {
              final entry = photoEntries[index];
              return Padding(
                padding: const EdgeInsets.only(right: 12),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(14),
                  child: Stack(
                    children: [
                      Image.network(
                        entry.photo!,
                        width: 100,
                        height: 100,
                        fit: BoxFit.cover,
                        errorBuilder: (_, __, ___) => Container(
                          width: 100,
                          height: 100,
                          color: Colors.white12,
                          child: const Icon(Icons.broken_image, color: Colors.white24),
                        ),
                      ),
                      Positioned(
                        bottom: 0,
                        left: 0,
                        right: 0,
                        child: Container(
                          padding: const EdgeInsets.all(4),
                          decoration: BoxDecoration(
                            gradient: LinearGradient(
                              colors: [
                                Colors.black.withOpacity(.7),
                                Colors.transparent,
                              ],
                              begin: Alignment.bottomCenter,
                              end: Alignment.topCenter,
                            ),
                          ),
                          child: Text(
                            "${entry.date.day}/${entry.date.month}",
                            style: GoogleFonts.poppins(
                              color: Colors.white,
                              fontSize: 9,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _buildEntryTile(ProgressModel entry) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        gradient: LinearGradient(
          colors: [
            Colors.white.withOpacity(.07),
            Colors.white.withOpacity(.02),
          ],
        ),
        border: Border.all(color: Colors.white.withOpacity(.10)),
      ),
      child: Row(
        children: [
          Container(
            width: 48,
            height: 48,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: _accent.withOpacity(.15),
            ),
            child: Icon(
              Icons.monitor_weight,
              color: _accent,
              size: 22,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  "${entry.weight.toStringAsFixed(1)} kg"
                  "${entry.bmi > 0 ? "  •  BMI ${entry.bmi.toStringAsFixed(1)}" : ""}",
                  style: GoogleFonts.poppins(
                    color: Colors.white,
                    fontWeight: FontWeight.w600,
                    fontSize: 14,
                  ),
                ),
                const SizedBox(height: 3),
                Text(
                  "${entry.date.day}/${entry.date.month}/${entry.date.year}"
                  "${entry.notes.isNotEmpty ? "  •  ${entry.notes}" : ""}",
                  style: GoogleFonts.poppins(
                    color: Colors.white54,
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ),
          if (entry.isPending)
            const Icon(
              Icons.cloud_upload_outlined,
              color: Colors.orangeAccent,
              size: 18,
            ),
        ],
      ),
    );
  }

  PreferredSizeWidget _glassAppBar(String title) {
    return PreferredSize(
      preferredSize: const Size.fromHeight(kToolbarHeight),
      child: ClipRRect(
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 16, sigmaY: 16),
          child: AppBar(
            backgroundColor: Colors.white.withOpacity(.08),
            elevation: 0,
            scrolledUnderElevation: 0,
            iconTheme: const IconThemeData(color: Colors.white),
            title: Text(
              title,
              style: GoogleFonts.poppins(
                color: Colors.white,
                fontSize: 18,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: _glassAppBar("My Progress"),
      floatingActionButton: Padding(
        // DashboardScreen's Scaffold uses extendBody: true, so this
        // screen's content (and default FAB position) extends behind
        // its translucent bottom nav bar. Lift the FAB clear of it.
        padding: const EdgeInsets.only(bottom: 70),
        child: FloatingActionButton.extended(
          onPressed: _openAddSheet,
          backgroundColor: _accent,
          foregroundColor: Colors.black,
          icon: const Icon(Icons.add),
          label: Text(
            "Log Entry",
            style: GoogleFonts.poppins(fontWeight: FontWeight.w600),
          ),
        ),
      ),
      body: Stack(
        children: [

          Container(
            width: double.infinity,
            height: double.infinity,
            decoration: const BoxDecoration(gradient: _bgGradient),
          ),

          Positioned(
            top: -90,
            right: -70,
            child: Container(
              width: 200,
              height: 200,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: Colors.white.withOpacity(0.06),
              ),
            ),
          ),

          Positioned(
            bottom: -110,
            left: -80,
            child: Container(
              width: 240,
              height: 240,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: Colors.white.withOpacity(0.05),
              ),
            ),
          ),

          SafeArea(
            child: loading
                ? Center(
                    child: CircularProgressIndicator(color: _accent),
                  )
                : RefreshIndicator(
                    onRefresh: loadProgress,
                    color: _accent,
                    backgroundColor: const Color(0xff203A43),
                    child: SingleChildScrollView(
                      physics: const AlwaysScrollableScrollPhysics(),
                      padding: EdgeInsets.fromLTRB(
                        16,
                        kToolbarHeight + 16,
                        16,
                        16,
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          if (isOffline)
                            Container(
                              width: double.infinity,
                              margin: const EdgeInsets.only(bottom: 14),
                              padding: const EdgeInsets.all(10),
                              decoration: BoxDecoration(
                                color: Colors.orangeAccent.withOpacity(0.15),
                                borderRadius: BorderRadius.circular(10),
                                border: Border.all(
                                  color: Colors.orangeAccent.withOpacity(.3),
                                ),
                              ),
                              child: Row(
                                children: [
                                  const Icon(
                                    Icons.cloud_off,
                                    color: Colors.orangeAccent,
                                    size: 16,
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Text(
                                      "You're offline — showing cached data. New entries will sync automatically.",
                                      style: GoogleFonts.poppins(
                                        fontSize: 12,
                                        color: Colors.white70,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          if (error != null)
                            Padding(
                              padding: const EdgeInsets.only(bottom: 14),
                              child: Text(
                                error!,
                                style: GoogleFonts.poppins(
                                  color: Colors.redAccent.shade100,
                                  fontSize: 13,
                                ),
                              ),
                            ),
                          _buildChart(),
                          const SizedBox(height: 16),
                          _buildPhotoStrip(),
                          if (entries.any((e) => e.photo != null))
                            const SizedBox(height: 16),
                          Text(
                            "History",
                            style: GoogleFonts.poppins(
                              fontWeight: FontWeight.w600,
                              fontSize: 15,
                              color: Colors.white,
                            ),
                          ),
                          const SizedBox(height: 10),
                          if (entries.isEmpty)
                            Padding(
                              padding: const EdgeInsets.symmetric(
                                vertical: 30,
                              ),
                              child: Center(
                                child: Column(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Container(
                                      width: 64,
                                      height: 64,
                                      decoration: BoxDecoration(
                                        shape: BoxShape.circle,
                                        color: Colors.white.withOpacity(.08),
                                      ),
                                      child: const Icon(
                                        Icons.show_chart,
                                        color: Colors.white54,
                                        size: 28,
                                      ),
                                    ),
                                    const SizedBox(height: 14),
                                    Text(
                                      "No progress logged yet.\nTap \"Log Entry\" to get started.",
                                      textAlign: TextAlign.center,
                                      style: GoogleFonts.poppins(
                                        color: Colors.white60,
                                        fontSize: 13,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            )
                          else
                            ListView.builder(
                              shrinkWrap: true,
                              physics: const NeverScrollableScrollPhysics(),
                              itemCount: entries.length,
                              itemBuilder: (_, index) =>
                                  _buildEntryTile(entries[index]),
                            ),
                          const SizedBox(height: 80),
                        ],
                      ),
                    ),
                  ),
          ),
        ],
      ),
    );
  }
}