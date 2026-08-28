import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show PlatformException;
import 'package:flutter_animate/flutter_animate.dart';

import 'package:glassmorphism/glassmorphism.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:local_auth/local_auth.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import '../../services/auth_services.dart';
import '../dashboard/dashboard_screen.dart';
import 'change_password_screen.dart';

// Tailwind's emerald-400 equivalent — Colors.emerald doesn't exist in Flutter's
// Material Colors class, so we define it ourselves.
const Color kEmerald400 = Color(0xFF34D399);

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {

  /// Controllers
  final emailController = TextEditingController();
  final passwordController = TextEditingController();

  /// Services
  final AuthService authService = AuthService();
  final LocalAuthentication auth = LocalAuthentication();

  /// Secure, encrypted, per-app storage (Android Keystore / iOS Keychain).
  /// This is where the email/password used for silent biometric
  /// re-login live — never in SharedPreferences.
  final FlutterSecureStorage secureStorage = const FlutterSecureStorage();
  static const _bioEmailKey = "bio_email";
  static const _bioPasswordKey = "bio_password";

  /// UI State
  bool loading = false;
  bool obscure = true;
  bool rememberMe = true;

  /// Biometric state
  /// biometricAvailable  -> device supports biometrics (hardware + enrolled)
  /// hasSavedCredentials -> there's an email/password saved securely on
  ///                        this device that fingerprint can unlock.
  ///                        This survives logout and app kill, unlike a
  ///                        session token, because it's stored separately.
  bool biometricAvailable = false;
  bool hasSavedCredentials = false;
  bool checkingBiometric = true;

  @override
  void initState() {
    super.initState();
    _initBiometrics();
  }

  //---------------------------------------------------------
  // Check device biometric support + existing saved credentials
  //---------------------------------------------------------

  Future<void> _initBiometrics() async {
    if (kIsWeb) {
      setState(() => checkingBiometric = false);
      return;
    }

    try {
      final canCheck = await auth.canCheckBiometrics;
      final isSupported = await auth.isDeviceSupported();
      final savedEmail = await secureStorage.read(key: _bioEmailKey);
      final savedPassword = await secureStorage.read(key: _bioPasswordKey);

      setState(() {
        biometricAvailable = canCheck && isSupported;
        hasSavedCredentials =
            savedEmail != null && savedEmail.isNotEmpty &&
            savedPassword != null && savedPassword.isNotEmpty;
        checkingBiometric = false;
      });
    } catch (e) {
      debugPrint("Biometric init error: $e");
      setState(() => checkingBiometric = false);
    }
  }

  //---------------------------------------------------------
  // Login Method (unchanged logic from the working version)
  //---------------------------------------------------------

  Future<void> login() async {
    if (emailController.text.isEmpty || passwordController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Please enter email and password")),
      );
      return;
    }

    final email = emailController.text.trim();
    final password = passwordController.text.trim();

    try {
      setState(() {
        loading = true;
      });

      final response = await authService.login(email, password);

      // Save/clear the biometric credentials based on Remember Me.
      // Unchecking Remember Me and logging in again removes any
      // previously saved fingerprint credentials for this account.
      if (!kIsWeb) {
        if (rememberMe) {
          await secureStorage.write(key: _bioEmailKey, value: email);
          await secureStorage.write(key: _bioPasswordKey, value: password);
          if (mounted) setState(() => hasSavedCredentials = true);
        } else {
          await secureStorage.delete(key: _bioEmailKey);
          await secureStorage.delete(key: _bioPasswordKey);
          if (mounted) setState(() => hasSavedCredentials = false);
        }
      }

      if (!mounted) return;
      await _handleLoginResponse(response);
    } catch (e) {
      if (!mounted) return;

      final errMsg = e.toString().replaceAll("Exception: ", "");
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(errMsg.isNotEmpty ? errMsg : "Invalid email or password"),
          backgroundColor: Colors.red,
        ),
      );
    } finally {
      if (mounted) {
        setState(() {
          loading = false;
        });
      }
    }
  }

  //---------------------------------------------------------
  // Shared handling for a successful login API response,
  // whether it came from the password form or a silent
  // biometric re-login.
  //---------------------------------------------------------

  Future<void> _handleLoginResponse(Map<String, dynamic> response) async {
    final prefs = await SharedPreferences.getInstance();

    final clientData = response["client"] is Map ? response["client"] as Map<String, dynamic> : {};
    final clientId = (clientData["_id"] ?? clientData["id"] ?? "").toString();
    
    String trainerId = "";
    if (clientData["trainer"] != null) {
      if (clientData["trainer"] is Map) {
        trainerId = (clientData["trainer"]["_id"] ?? clientData["trainer"]["id"] ?? "").toString();
      } else {
        trainerId = clientData["trainer"].toString();
      }
    }

    await prefs.setString("clientToken", response["token"]?.toString() ?? "");
    await prefs.setString("clientId", clientId);
    await prefs.setString("trainerId", trainerId);
    await prefs.setString("clientName", clientData["name"]?.toString() ?? "");
    await prefs.setString("clientEmail", clientData["email"]?.toString() ?? "");

    if (!mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(response["message"]),
        backgroundColor: Colors.green,
      ),
    );

    Navigator.pushReplacement(
      context,
      MaterialPageRoute(builder: (_) => const DashboardScreen()),
    );
  }

  //---------------------------------------------------------
  // Biometric Login
  // local_auth has no web implementation, so every entry
  // is guarded with !kIsWeb checks.
  //---------------------------------------------------------

  Future<void> loginWithBiometrics() async {
    if (kIsWeb || !biometricAvailable || !hasSavedCredentials) return;

    try {
      final authenticated = await auth.authenticate(
        localizedReason: "Please authenticate to sign in to your profile",
        options: const AuthenticationOptions(
          biometricOnly: true,
          stickyAuth: true,
        ),
      );

      if (!authenticated) return;

      final email = await secureStorage.read(key: _bioEmailKey);
      final password = await secureStorage.read(key: _bioPasswordKey);

      if (email == null || password == null) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text("Biometric verification failed. Please sign in with password."),
            backgroundColor: Colors.red,
          ),
        );
        return;
      }

      setState(() {
        loading = true;
      });

      final response = await authService.login(email, password);

      if (!mounted) return;
      await _handleLoginResponse(response);
    } on PlatformException catch (e) {
      debugPrint("Biometric login exception: $e");
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text("Biometric authentication error: ${e.message}"),
          backgroundColor: Colors.red,
        ),
      );
    } catch (e) {
      debugPrint("Biometric login unexpected error: $e");
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text("An error occurred during biometric sign in."),
          backgroundColor: Colors.red,
        ),
      );
    } finally {
      if (mounted) {
        setState(() {
          loading = false;
        });
      }
    }
  }

  @override
  void dispose() {
    emailController.dispose();
    passwordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final size = MediaQuery.of(context).size;

    return Scaffold(
      body: Stack(
        children: [
          // Background Color / Gradient
          Container(
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  Color(0xFF0F172A), // Dark Slate
                  Color(0xFF1E293B), // Medium Slate
                  Color(0xFF0F172A),
                ],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
            ),
          ),

          // Glowing accents
          Positioned(
            top: -100,
            left: -100,
            child: Container(
              width: 300,
              height: 300,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  colors: [
                    kEmerald400.withOpacity(0.3),
                    Colors.transparent,
                  ],
                ),
              ),
            ),
          ),
          Positioned(
            bottom: -50,
            right: -50,
            child: Container(
              width: 250,
              height: 250,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  colors: [
                    Colors.teal.withOpacity(0.2),
                    Colors.transparent,
                  ],
                ),
              ),
            ),
          ),

          SafeArea(
            child: Center(
              child: SingleChildScrollView(
                padding: const EdgeInsets.symmetric(horizontal: 24),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    // Gym Logo / Icon
                    Icon(
                      Icons.fitness_center_rounded,
                      size: 64,
                      color: kEmerald400,
                    ).animate().scale(
                          duration: 600.ms,
                          curve: Curves.easeOutBack,
                        ),
                    const SizedBox(height: 16),

                    // App Title
                    Text(
                      "FITCOACH",
                      style: GoogleFonts.poppins(
                        fontSize: 32,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                        letterSpacing: 2,
                      ),
                    ).animate().fadeIn(delay: 200.ms),
                    const SizedBox(height: 6),
                    Text(
                      "Client Portal",
                      style: GoogleFonts.inter(
                        fontSize: 14,
                        color: Colors.white54,
                      ),
                    ).animate().fadeIn(delay: 300.ms),
                    const SizedBox(height: 40),

                    // Glassmorphic Container
                    GlassmorphicContainer(
                      width: double.infinity,
                      height: 430, // Adjusted height to accommodate Remember Me & Fingerprint
                      borderRadius: 24,
                      blur: 20,
                      alignment: Alignment.center,
                      border: 1.5,
                      linearGradient: LinearGradient(
                        colors: [
                          Colors.white.withOpacity(0.1),
                          Colors.white.withOpacity(0.03),
                        ],
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                      ),
                      borderGradient: LinearGradient(
                        colors: [
                          kEmerald400.withOpacity(0.5),
                          Colors.white.withOpacity(0.1),
                        ],
                      ),
                      child: Padding(
                        padding: const EdgeInsets.all(24.0),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Text(
                              "Welcome Back",
                              style: GoogleFonts.poppins(
                                fontSize: 20,
                                fontWeight: FontWeight.w600,
                                color: Colors.white,
                              ),
                              textAlign: TextAlign.center,
                            ),
                            const SizedBox(height: 24),

                            // Email Field
                            TextField(
                              controller: emailController,
                              style: const TextStyle(color: Colors.white),
                              keyboardType: TextInputType.emailAddress,
                              decoration: InputDecoration(
                                hintText: "Email Address",
                                hintStyle: const TextStyle(color: Colors.white38),
                                prefixIcon: const Icon(
                                  Icons.email_outlined,
                                  color: Colors.white54,
                                ),
                                filled: true,
                                fillColor: Colors.white.withOpacity(0.05),
                                border: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(16),
                                  borderSide: BorderSide.none,
                                ),
                                contentPadding: const EdgeInsets.symmetric(
                                  vertical: 16,
                                  horizontal: 16,
                                ),
                              ),
                            ),
                            const SizedBox(height: 16),

                            // Password Field
                            TextField(
                              controller: passwordController,
                              obscureText: obscure,
                              style: const TextStyle(color: Colors.white),
                              decoration: InputDecoration(
                                hintText: "Password",
                                hintStyle: const TextStyle(color: Colors.white38),
                                prefixIcon: const Icon(
                                  Icons.lock_outline,
                                  color: Colors.white54,
                                ),
                                suffixIcon: IconButton(
                                  icon: Icon(
                                    obscure
                                        ? Icons.visibility_off_outlined
                                        : Icons.visibility_outlined,
                                    color: Colors.white54,
                                  ),
                                  onPressed: () {
                                    setState(() {
                                      obscure = !obscure;
                                    });
                                  },
                                ),
                                filled: true,
                                fillColor: Colors.white.withOpacity(0.05),
                                border: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(16),
                                  borderSide: BorderSide.none,
                                ),
                                contentPadding: const EdgeInsets.symmetric(
                                  vertical: 16,
                                  horizontal: 16,
                                ),
                              ),
                            ),
                            const SizedBox(height: 12),

                            // Remember Me Checkbox
                            Theme(
                              data: ThemeData(
                                unselectedWidgetColor: Colors.white30,
                              ),
                              child: CheckboxListTile(
                                contentPadding: EdgeInsets.zero,
                                title: const Text(
                                  "Remember Me (Fingerprint Login)",
                                  style: TextStyle(color: Colors.white70, fontSize: 13),
                                ),
                                value: rememberMe,
                                onChanged: (value) {
                                  if (value != null) {
                                    setState(() {
                                      rememberMe = value;
                                    });
                                  }
                                },
                                activeColor: kEmerald400,
                                checkColor: Colors.black,
                                controlAffinity: ListTileControlAffinity.leading,
                              ),
                            ),
                            const SizedBox(height: 16),

                            // Sign In Buttons (Password / Biometrics side-by-side or stacked)
                            Row(
                              children: [
                                Expanded(
                                  child: ElevatedButton(
                                    onPressed: loading ? null : login,
                                    style: ElevatedButton.styleFrom(
                                      backgroundColor: kEmerald400,
                                      foregroundColor: Colors.black,
                                      padding: const EdgeInsets.symmetric(vertical: 16),
                                      shape: RoundedRectangleBorder(
                                        borderRadius: BorderRadius.circular(16),
                                      ),
                                      elevation: 0,
                                    ),
                                    child: loading
                                        ? const SizedBox(
                                            width: 24,
                                            height: 24,
                                            child: CircularProgressIndicator(
                                              color: Colors.black,
                                              strokeWidth: 2,
                                            ),
                                          )
                                        : Text(
                                            "SIGN IN",
                                            style: GoogleFonts.poppins(
                                              fontSize: 16,
                                              fontWeight: FontWeight.bold,
                                              letterSpacing: 1,
                                            ),
                                          ),
                                  ),
                                ),
                                if (!checkingBiometric && biometricAvailable && hasSavedCredentials) ...[
                                  const SizedBox(width: 12),
                                  Container(
                                    height: 52,
                                    width: 52,
                                    decoration: BoxDecoration(
                                      color: Colors.white.withOpacity(0.05),
                                      borderRadius: BorderRadius.circular(16),
                                    ),
                                    child: IconButton(
                                      onPressed: loading ? null : loginWithBiometrics,
                                      icon: Icon(
                                        Icons.fingerprint_rounded,
                                        size: 28,
                                        color: kEmerald400,
                                      ),
                                    ),
                                  ),
                                ]
                              ],
                            ),
                          ],
                        ),
                      ),
                    ).animate().fadeIn(delay: 400.ms).slideY(begin: 0.1, end: 0),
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