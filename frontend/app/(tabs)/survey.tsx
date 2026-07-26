import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Pressable,
  Image,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { LinearGradient } from 'expo-linear-gradient';
import { useSurveyDraft, getDraft, clearDraft, clearDraftField } from "@/utils/surveyDraft";
import { saveSurvey, generateSurveyId, SurveyItem } from "@/utils/storage";
import { Colors, Shadows } from "@/constants/theme";

const PRIORITIES = [
  { key: "Low",    color: "#16A34A", bg: "#DCFCE7" },
  { key: "Medium", color: "#D97706", bg: "#FEF3C7" },
  { key: "High",   color: "#DC2626", bg: "#FEE2E2" },
];

export default function SurveyScreen() {
  const [siteName, setSiteName]       = useState("");
  const [clientName, setClientName]   = useState("");
  const [description, setDescription] = useState("");
  const [notes, setNotes]             = useState("");
  const [priority, setPriority]       = useState("Medium");
  const [saving, setSaving]           = useState(false);
  const [date]                        = useState(new Date().toLocaleDateString());

  const draft = useSurveyDraft();

  const pasteClipboard = async () => {
    const text = await Clipboard.getStringAsync();
    if (!text) { Alert.alert("Clipboard", "No text found in clipboard."); return; }
    setNotes(text);
  };

  const resetForm = () => {
    setSiteName(""); setClientName(""); setDescription(""); setNotes(""); setPriority("Medium");
  };

  const validateForm = async () => {
    if (!siteName.trim())    { Alert.alert("Required", "Please enter a Site Name.");   return; }
    if (!clientName.trim())  { Alert.alert("Required", "Please enter a Client Name."); return; }
    if (!description.trim()) { Alert.alert("Required", "Please enter a Description."); return; }

    setSaving(true);
    const survey: SurveyItem = {
      id: generateSurveyId(),
      siteName: siteName.trim(),
      clientName: clientName.trim(),
      description: description.trim(),
      priority,
      date,
      notes: notes.trim(),
      createdAt: Date.now(),
      ...getDraft(),
    };
    await saveSurvey(survey);
    clearDraft();
    resetForm();
    setSaving(false);
    router.push({ pathname: "/preview", params: { surveyId: survey.id } });
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.pageHeader}>
        <Text style={styles.pageTitle}>New Survey</Text>
        <Text style={styles.pageSub}>Fill in the field details below.</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        {/* Basic Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Basic Info</Text>

          <Label icon="business" text="Site Name" />
          <TextInput
            style={styles.input}
            placeholder="e.g. Green Valley Site"
            placeholderTextColor="#94A3B8"
            value={siteName}
            onChangeText={setSiteName}
          />

          <Label icon="person" text="Client Name" />
          <TextInput
            style={[styles.input, { marginBottom: 0 }]}
            placeholder="e.g. ABC Corporation"
            placeholderTextColor="#94A3B8"
            value={clientName}
            onChangeText={setClientName}
          />
        </View>

        {/* Description */}
        <View style={styles.card}>
          <Label icon="document-text" text="Description" />
          <TextInput
            style={[styles.input, styles.textarea, { marginBottom: 0 }]}
            multiline
            placeholder="Describe the site or survey purpose…"
            placeholderTextColor="#94A3B8"
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* Priority & Date */}
        <View style={styles.card}>
          <Label icon="alert-circle" text="Priority" />
          <View style={styles.priorityRow}>
            {PRIORITIES.map((p) => (
              <Pressable
                key={p.key}
                onPress={() => setPriority(p.key)}
                style={[
                  styles.priorityButton,
                  priority === p.key && { backgroundColor: p.bg, borderColor: p.color },
                ]}
              >
                <View style={[styles.priorityDot, { backgroundColor: p.color }]} />
                <Text style={[styles.priorityText, priority === p.key && { color: p.color, fontWeight: "700" }]}>
                  {p.key}
                </Text>
              </Pressable>
            ))}
          </View>

          <Label icon="calendar" text="Survey Date" />
          <View style={[styles.infoChip, { marginBottom: 0 }]}>
            <Ionicons name="calendar-outline" size={18} color="#2563EB" />
            <Text style={styles.infoChipText}>{date}</Text>
          </View>
        </View>

        {/* Capture */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Capture</Text>

          <Label icon="camera" text="Photo" />
          <Pressable style={styles.captureBtn} onPress={() => router.push({ pathname: "/camera" })}>
            <Ionicons name="camera-outline" size={20} color="#2563EB" />
            <Text style={styles.captureBtnText}>{draft.photoUri ? "Change Photo" : "Capture Photo"}</Text>
            <Ionicons name="chevron-forward" size={16} color="#94A3B8" style={{ marginLeft: "auto" }} />
          </Pressable>
          {draft.photoUri ? (
            <View style={styles.chip}>
              <Image source={{ uri: draft.photoUri }} style={styles.chipThumb} />
              <View style={styles.chipBody}>
                <Text style={styles.chipTitle}>Photo attached</Text>
                {draft.photoTime ? <Text style={styles.chipSub}>at {draft.photoTime}</Text> : null}
              </View>
              <Pressable hitSlop={8} onPress={() => clearDraftField("photoUri", "photoTime")}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </Pressable>
            </View>
          ) : null}

          <Label icon="location" text="Location" />
          <Pressable style={styles.captureBtn} onPress={() => router.push({ pathname: "/location" })}>
            <Ionicons name="location-outline" size={20} color="#2563EB" />
            <Text style={styles.captureBtnText}>{draft.latitude ? "Change Location" : "Get Location"}</Text>
            <Ionicons name="chevron-forward" size={16} color="#94A3B8" style={{ marginLeft: "auto" }} />
          </Pressable>
          {draft.latitude && draft.longitude ? (
            <View style={styles.chip}>
              <View style={styles.chipIcon}>
                <Ionicons name="location" size={18} color="#2563EB" />
              </View>
              <View style={styles.chipBody}>
                <Text style={styles.chipTitle}>{draft.latitude}, {draft.longitude}</Text>
                {draft.accuracy ? <Text style={styles.chipSub}>±{draft.accuracy} m accuracy</Text> : null}
              </View>
              <Pressable hitSlop={8} onPress={() => clearDraftField("latitude", "longitude", "accuracy")}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </Pressable>
            </View>
          ) : null}

          <Label icon="people" text="Contact" />
          <Pressable style={[styles.captureBtn, { marginBottom: 0 }]} onPress={() => router.push({ pathname: "/contacts" })}>
            <Ionicons name="people-outline" size={20} color="#2563EB" />
            <Text style={styles.captureBtnText}>{draft.contactName ? "Change Contact" : "Select Contact"}</Text>
            <Ionicons name="chevron-forward" size={16} color="#94A3B8" style={{ marginLeft: "auto" }} />
          </Pressable>
          {draft.contactName ? (
            <View style={[styles.chip, { marginBottom: 0 }]}>
              <View style={styles.chipIcon}>
                <Ionicons name="person" size={18} color="#2563EB" />
              </View>
              <View style={styles.chipBody}>
                <Text style={styles.chipTitle}>{draft.contactName}</Text>
                {draft.contactPhone ? <Text style={styles.chipSub}>{draft.contactPhone}</Text> : null}
              </View>
              <Pressable hitSlop={8} onPress={() => clearDraftField("contactName", "contactPhone")}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </Pressable>
            </View>
          ) : null}
        </View>

        {/* Notes */}
        <View style={styles.card}>
          <Label icon="clipboard" text="Notes" />
          <TextInput
            style={[styles.input, styles.textarea]}
            multiline
            placeholder="Additional notes or observations…"
            placeholderTextColor="#94A3B8"
            value={notes}
            onChangeText={setNotes}
          />
          <Pressable style={styles.pasteBtn} onPress={pasteClipboard}>
            <Ionicons name="clipboard-outline" size={16} color="#2563EB" />
            <Text style={styles.pasteBtnText}>Paste from Clipboard</Text>
          </Pressable>
        </View>

        {/* Submit */}
        <Pressable
          onPress={validateForm}
          disabled={saving}
        >
          <LinearGradient
            colors={saving ? ['#94A3B8', '#64748B'] : ['#10B981', '#059669']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.submitBtn}
          >
            <Ionicons name="save" size={20} color="#fff" />
            <Text style={styles.submitBtnText}>{saving ? "Saving…" : "Save & Preview"}</Text>
          </LinearGradient>
        </Pressable>

        <View style={{ height: 110 }} />
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Label({ icon, text }: { icon: React.ComponentProps<typeof Ionicons>["name"]; text: string }) {
  return (
    <View style={styles.labelRow}>
      <Ionicons name={icon} size={15} color="#64748B" />
      <Text style={styles.labelText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F7FB" },
  pageHeader: {
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 14,
    backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#F1F5F9",
    alignSelf: 'center', width: '100%', maxWidth: 800,
  },
  pageTitle: { fontSize: 22, fontWeight: "800", color: "#0F172A" },
  pageSub: { marginTop: 2, color: "#64748B", fontSize: 14 },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, gap: 16, alignSelf: 'center', width: '100%', maxWidth: 800 },
  card: {
    backgroundColor: "#fff", borderRadius: 24, padding: 20,
    ...Shadows.soft, borderWidth: 0,
  },
  cardTitle: { fontSize: 16, fontWeight: "800", color: "#0F172A", marginBottom: 14, letterSpacing: -0.3 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 14, marginBottom: 8 },
  labelText: { fontSize: 14, fontWeight: "600", color: "#334155" },
  input: {
    backgroundColor: "#F8FAFC", borderRadius: 16,
    borderWidth: 1, borderColor: "#E2E8F0",
    paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: "#0F172A", marginBottom: 4,
  },
  textarea: { height: 100, textAlignVertical: "top" },
  priorityRow: { flexDirection: "row", gap: 8 },
  priorityButton: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 6, paddingVertical: 11, borderRadius: 12,
    backgroundColor: "#F8FAFC", borderWidth: 1.5, borderColor: "#E2E8F0",
  },
  priorityDot: { width: 8, height: 8, borderRadius: 4 },
  priorityText: { color: "#64748B", fontWeight: "600", fontSize: 14 },
  infoChip: {
    flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: "#F8FAFC", borderRadius: 14, borderWidth: 1, borderColor: "#E2E8F0",
    paddingHorizontal: 14, paddingVertical: 13,
  },
  infoChipText: { color: "#0F172A", fontSize: 15, fontWeight: "600" },
  captureBtn: {
    flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: "#F8FAFC", borderRadius: 14, borderWidth: 1, borderColor: "#E2E8F0",
    paddingHorizontal: 14, paddingVertical: 13, marginBottom: 10,
  },
  captureBtnText: { color: "#0F172A", fontSize: 15, fontWeight: "600", flex: 1 },
  chip: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#EFF6FF", borderRadius: 14, padding: 12,
    borderWidth: 1, borderColor: "#BFDBFE", marginBottom: 10, gap: 10,
  },
  chipThumb: { width: 42, height: 42, borderRadius: 10, backgroundColor: "#BFDBFE" },
  chipIcon: {
    width: 42, height: 42, borderRadius: 12,
    backgroundColor: "#fff", alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: "#BFDBFE",
  },
  chipBody: { flex: 1 },
  chipTitle: { fontWeight: "700", fontSize: 14, color: "#1E40AF" },
  chipSub: { marginTop: 2, color: "#3B82F6", fontSize: 12 },
  pasteBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    alignSelf: "flex-start", paddingVertical: 8, paddingHorizontal: 14,
    backgroundColor: "#EFF6FF", borderRadius: 10, borderWidth: 1, borderColor: "#BFDBFE",
  },
  pasteBtnText: { color: "#2563EB", fontWeight: "700", fontSize: 13 },
  submitBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, paddingVertical: 18, borderRadius: 20, ...Shadows.medium,
  },
  submitBtnText: { color: "#fff", fontWeight: "800", fontSize: 17 },
});
