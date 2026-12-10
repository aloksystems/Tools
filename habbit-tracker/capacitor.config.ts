import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.habit.tracker",
  appName: "Habits",
  webDir: "out",
  server: {
    androidScheme: "https",
  },
  plugins: {
    FirebaseAuthentication: {
      // Use native Google sign-in inside the app. skipNativeAuth lets our app
      // handle the returned credential via signInWithCredential.
      skipNativeAuth: true,
      providers: ["google.com"],
    },
  },
};

export default config;
