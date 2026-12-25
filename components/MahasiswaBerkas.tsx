// PENGUMPULAN BERKAS TUGAS MAHASISWA (Modul 5: expo-document-picker & expo-haptics)
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { colors, fontFamily, typography } from "../constants/styles";
import { AppButton } from "./ui";

export interface BerkasLampiranInfo {
  name: string;
  size?: number;
  mimeType?: string;
  uri?: string;
}

export interface MahasiswaBerkasProps {
  berkas: BerkasLampiranInfo | null;
  onPilihBerkas: (berkasBaru: BerkasLampiranInfo) => void;
  onHapusBerkas: () => void;
  disabled?: boolean;
}

export function formatUkuranBerkas(size?: number): string {
  if (size === undefined) return "-";
  if (size < 1024) return `${size} byte`;
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB (${size} byte)`;
  }
  return `${(size / (1024 * 1024)).toFixed(2)} MB (${size} byte)`;
}

export default function MahasiswaBerkas({
  berkas,
  onPilihBerkas,
  onHapusBerkas,
  disabled = false,
}: MahasiswaBerkasProps) {
  const pilihBerkas = async () => {
    const result = await DocumentPicker.getDocumentAsync();
    if (!result.canceled) {
      const asset = result.assets[0];
      onPilihBerkas({
        name: asset.name,
        size: asset.size,
        mimeType: asset.mimeType,
        uri: asset.uri,
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const hapusBerkas = async () => {
    onHapusBerkas();
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View>
      <Text style={berkasStyles.fieldLabel}>Lampiran Berkas Dokumen</Text>

      {berkas ? (
        <View style={berkasStyles.fileCard}>
          <View style={berkasStyles.fileTopRow}>
            <View style={berkasStyles.fileIconWrap}>
              <Ionicons
                name="document-text-outline"
                size={22}
                color={colors.primary}
              />
            </View>
            <View style={berkasStyles.fileMainCol}>
              <Text style={berkasStyles.fileName}>{berkas.name}</Text>
              <Text style={berkasStyles.fileMeta}>
                Ukuran: {formatUkuranBerkas(berkas.size)}
              </Text>
            </View>
          </View>

          <View style={berkasStyles.detailList}>
            <Text style={berkasStyles.detailItem}>
              Tipe MIME: {berkas.mimeType ?? "application/octet-stream"}
            </Text>
            {berkas.uri ? (
              <Text
                style={berkasStyles.detailItem}
                numberOfLines={2}
                ellipsizeMode="middle"
              >
                URI: {berkas.uri}
              </Text>
            ) : null}
          </View>
        </View>
      ) : (
        <View style={berkasStyles.emptyBox}>
          <Ionicons
            name="cloud-upload-outline"
            size={28}
            color={colors.textSecondary}
          />
          <Text style={berkasStyles.emptyTitle}>Belum Ada File Terlampir</Text>
          <Text style={berkasStyles.emptyBody}>
            Lampirkan dokumen jawaban (PDF, DOCX, ZIP, atau gambar) dari perangkat Anda.
          </Text>
        </View>
      )}

      <View style={berkasStyles.actionRow}>
        <View style={berkasStyles.flexBtn}>
          <AppButton
            title={berkas ? "Ganti Berkas" : "Pilih Berkas"}
            variant="secondary"
            icon="folder-open-outline"
            disabled={disabled}
            onPress={pilihBerkas}
          />
        </View>

        {berkas ? (
          <View style={berkasStyles.flexBtn}>
            <AppButton
              title="Hapus Berkas"
              variant="danger"
              icon="trash-outline"
              disabled={disabled}
              onPress={hapusBerkas}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const berkasStyles = StyleSheet.create({
  fieldLabel: {
    ...typography.label,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptyBox: {
    alignItems: "center",
    backgroundColor: colors.neutralBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 12,
  },
  emptyTitle: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.textPrimary,
    marginTop: 6,
  },
  emptyBody: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 2,
  },
  fileCard: {
    backgroundColor: colors.background,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 12,
  },
  fileTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  fileIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  fileMainCol: {
    flex: 1,
  },
  fileName: {
    ...typography.bodyMedium,
    fontFamily: fontFamily.semiBold,
    color: colors.textPrimary,
  },
  fileMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    fontVariant: ["tabular-nums"],
    marginTop: 2,
  },
  detailList: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 3,
  },
  detailItem: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
  },
  flexBtn: {
    flex: 1,
  },
});
