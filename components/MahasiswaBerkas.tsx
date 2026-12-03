// DAFTAR ISI
// 1.1 IMPORT SECTION
// 1.2 EXPORT DEFAULT FUNCTION
//   2.1 STATE
//   2.2 FUNCTIONS
//   2.3 MAIN RENDER
// 1.3 STYLESHEET SECTION

// 1.1 IMPORT SECTION
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import { colors, styles } from "../constants/styles";

// 1.2 EXPORT DEFAULT FUNCTION
export default function MahasiswaBerkas() {
  // 2.1 STATE: menyimpan satu berkas yang dipilih atau null jika belum ada.
  const [berkas, setBerkas] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

  // 2.2 FUNCTIONS
  const pilihBerkas = async () => {
    // Pemilih file tidak memerlukan izin; jika batal, state tidak berubah.
    const result = await DocumentPicker.getDocumentAsync();
    if (!result.canceled) {
      setBerkas(result.assets[0]);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const hapusBerkas = async () => {
    setBerkas(null);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  // 2.3 MAIN RENDER
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Kumpulkan Berkas Tugas</Text>
      <View style={{ marginBottom: 8 }}>
        <Pressable style={styles.button} onPress={pilihBerkas}>
          <Text style={styles.buttonText}>Pilih Berkas</Text>
        </Pressable>
      </View>
      {berkas && (
        <View>
          <Text style={{ color: colors.text }}>Nama: {berkas.name}</Text>
          <Text style={{ color: colors.text }}>Ukuran: {berkas.size} byte</Text>
          <Text style={{ color: colors.text }}>Tipe: {berkas.mimeType}</Text>
          <Text style={{ color: colors.text }}>URI: {berkas.uri}</Text>
          <Pressable style={styles.button} onPress={hapusBerkas}>
            <Text style={styles.buttonText}>Hapus Berkas</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

// 1.3 STYLESHEET SECTION
// Komponen memakai styles dan colors bersama dari constants/styles.ts.