#!/bin/sh
# Installs SDK 58 compatible versions of everything. Run once:  sh setup.sh
set -e
rm -rf node_modules package-lock.json
npm install
npx expo install react react-native expo-status-bar expo-linear-gradient expo-font @expo/vector-icons \
  react-native-screens react-native-safe-area-context react-native-webview @react-native-async-storage/async-storage
npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install --fix
echo "Done. Now run: npx expo start -c"
