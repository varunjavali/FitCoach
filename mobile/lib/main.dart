import 'package:flutter/material.dart';

import 'config/app_theme.dart';
import 'models/client_model.dart';
import 'models/workout_model.dart';
import 'models/diet_model.dart';
import 'models/progress_model.dart';
import 'screens/auth/login_screen.dart';
import 'screens/dashboard/dashboard_screen.dart';
import 'screens/clients/client_list_screen.dart';
import 'screens/clients/client_details_screen.dart';
import 'screens/diet/client_diet_list_screen.dart';
import 'screens/diet/add_diet_screen.dart';
import 'screens/diet/diet_detail_screen.dart';
import 'screens/workouts/client_workout_list_screen.dart';
import 'screens/workouts/add_workout_screen.dart';
import 'screens/workouts/workout_details_screen.dart';
import 'screens/progress/progress_client_list_screen.dart';
import 'screens/progress/client_progress_list_screen.dart';
import 'screens/progress/add_progress_screen.dart';
import 'screens/progress/progress_detail_screen.dart';
import 'screens/chat/trainer_chat_screen.dart';

void main() {
  runApp(const FitCoachApp());
}

class FitCoachApp extends StatelessWidget {
  const FitCoachApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: "FitCoach",
      theme: AppTheme.lightTheme,
      initialRoute: "/login",
      routes: {
        "/login": (context) => const LoginScreen(),
        "/dashboard": (context) => const DashboardScreen(),
        "/clients": (context) => const ClientListScreen(),
        "/client/details": (context) {
          final args = ModalRoute.of(context)!.settings.arguments as ClientModel?;
          return ClientDetailsScreen(client: args!);
        },
        "/diet/clients": (context) => ClientDietListScreen(client: null),
        "/diet/add": (context) {
          final args = ModalRoute.of(context)!.settings.arguments as ClientModel?;
          return AddDietScreen(client: args);
        },
        "/diet/detail": (context) {
          final args = ModalRoute.of(context)!.settings.arguments as DietModel?;
          return DietDetailScreen(diet: args!);
        },
        "/workouts/clients": (context) => ClientWorkoutListScreen(client: null),
        "/workouts/add": (context) {
          final args = ModalRoute.of(context)!.settings.arguments as Map<String, dynamic>?;
          return AddWorkoutScreen(
            workout: args?['workout'],
            client: args?['client'],
          );
        },
        "/workouts/detail": (context) {
          final args = ModalRoute.of(context)!.settings.arguments as WorkoutModel?;
          return WorkoutDetailScreen(workout: args!);
        },
        "/progress/clients": (context) => const ProgressClientListScreen(),
        "/progress/client": (context) {
          final args = ModalRoute.of(context)!.settings.arguments as ClientModel?;
          return ClientProgressListScreen(client: args!);
        },
        "/progress/add": (context) {
          final args = ModalRoute.of(context)!.settings.arguments as Map<String, dynamic>?;
          return AddProgressScreen(
            progress: args?['progress'],
            client: args?['client'],
          );
        },
        "/progress/detail": (context) {
          final args = ModalRoute.of(context)!.settings.arguments as ProgressModel?;
          return ProgressDetailScreen(progress: args!);
        },
        "/chat": (context) {
          final args = ModalRoute.of(context)!.settings.arguments as ClientModel?;
          return TrainerChatScreen(client: args!);
        },
      },
    );
  }
}
