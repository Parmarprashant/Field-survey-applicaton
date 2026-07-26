import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    Image,
    ScrollView,
    Pressable,
    StyleSheet,
    ActivityIndicator,
    StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { loadSurveys, SurveyItem } from '@/utils/storage';

const PRIORITY_COLORS: Record<string, { bg: string; text: string }> = {
    High:   { bg: '#FEE2E2', text: '#DC2626' },
    Medium: { bg: '#FEF3C7', text: '#D97706' },
    Low:    { bg: '#DCFCE7', text: '#16A34A' },
};

export default function PreviewScreen() {
    const { surveyId } = useLocalSearchParams<{ surveyId?: string }>();
    const [survey, setSurvey] = useState<SurveyItem | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        (async () => {
            const surveys = await loadSurveys();
            const found = surveys.find((item) => item.id === surveyId) ?? null;
            if (active) { setSurvey(found); setLoading(false); }
        })();
        return () => { active = false; };
    }, [surveyId]);

    if (loading) {
        return (
            <SafeAreaView style={styles.centered}>
                <ActivityIndicator size="large" color="#2563EB" />
                <Text style={styles.loadingText}>Loading survey…</Text>
            </SafeAreaView>
        );
    }

    if (!survey) {
        return (
            <SafeAreaView style={styles.centered}>
                <View style={styles.notFoundIcon}>
                    <Ionicons name="document-outline" size={40} color="#94A3B8" />
                </View>
                <Text style={styles.notFoundTitle}>Survey not found</Text>
                <Text style={styles.notFoundSub}>It may have been deleted.</Text>
                <Pressable style={[styles.btn, styles.btnPrimary, { marginTop: 24 }]} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={18} color="#fff" />
                    <Text style={styles.btnText}>Go Back</Text>
                </Pressable>
            </SafeAreaView>
        );
    }

    const priority = PRIORITY_COLORS[survey.priority] ?? { bg: '#F1F5F9', text: '#64748B' };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <Pressable style={styles.closeBtn} onPress={() => router.back()} hitSlop={8}>
                    <Ionicons name="arrow-back" size={22} color="#0F172A" />
                </Pressable>
                <Text style={styles.headerTitle} numberOfLines={1}>Survey Preview</Text>
                <View style={[styles.priorityBadge, { backgroundColor: priority.bg }]}>
                    <Text style={[styles.priorityBadgeText, { color: priority.text }]}>{survey.priority}</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Hero */}
                {survey.photoUri ? (
                    <View style={styles.photoCard}>
                        <Image source={{ uri: survey.photoUri }} style={styles.photo} resizeMode="cover" />
                        {survey.photoTime ? (
                            <View style={styles.photoBadge}>
                                <Ionicons name="time-outline" size={13} color="#fff" />
                                <Text style={styles.photoBadgeText}>Captured at {survey.photoTime}</Text>
                            </View>
                        ) : null}
                    </View>
                ) : null}

                {/* Title */}
                <View style={styles.titleCard}>
                    <Text style={styles.surveyTitle}>{survey.siteName}</Text>
                    <View style={styles.idRow}>
                        <Ionicons name="barcode-outline" size={15} color="#94A3B8" />
                        <Text style={styles.surveyId}>{survey.id}</Text>
                    </View>
                </View>

                {/* Details */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Survey Details</Text>
                    <InfoRow icon="person-outline" label="Client" value={survey.clientName} />
                    <InfoRow icon="calendar-outline" label="Date" value={survey.date} />
                    <InfoRow icon="document-text-outline" label="Description" value={survey.description} />
                    {survey.notes ? <InfoRow icon="clipboard-outline" label="Notes" value={survey.notes} /> : null}
                </View>

                {/* Contact */}
                {survey.contactName ? (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Contact</Text>
                        <InfoRow icon="person" label="Name" value={survey.contactName} />
                        {survey.contactPhone ? <InfoRow icon="call-outline" label="Phone" value={survey.contactPhone} /> : null}
                    </View>
                ) : null}

                {/* Location */}
                {survey.latitude && survey.longitude ? (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Location</Text>
                        <InfoRow icon="navigate-outline" label="Latitude" value={survey.latitude} />
                        <InfoRow icon="navigate-outline" label="Longitude" value={survey.longitude} />
                        {survey.accuracy ? <InfoRow icon="radio-button-on-outline" label="Accuracy" value={`${survey.accuracy} m`} /> : null}
                    </View>
                ) : null}

                {/* Done */}
                <Pressable style={[styles.btn, styles.btnGreen, { marginTop: 8 }]} onPress={() => router.back()}>
                    <Ionicons name="checkmark-circle" size={20} color="#fff" />
                    <Text style={styles.btnText}>Done</Text>
                </Pressable>

                <View style={{ height: 32 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

function InfoRow({ icon, label, value }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; value: string }) {
    return (
        <View style={styles.infoRow}>
            <View style={styles.infoIconBox}>
                <Ionicons name={icon} size={16} color="#2563EB" />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F4F7FB' },
    centered: { flex: 1, backgroundColor: '#F4F7FB', alignItems: 'center', justifyContent: 'center', padding: 32 },
    loadingText: { marginTop: 12, color: '#64748B' },
    notFoundIcon: {
        width: 88, height: 88, borderRadius: 28,
        backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center', marginBottom: 16,
    },
    notFoundTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A', marginBottom: 8 },
    notFoundSub: { color: '#64748B' },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 16, paddingVertical: 14,
        backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    },
    closeBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
    headerTitle: { flex: 1, fontSize: 17, fontWeight: '700', color: '#0F172A', textAlign: 'center', marginHorizontal: 8 },
    priorityBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
    priorityBadgeText: { fontWeight: '700', fontSize: 13 },
    content: { padding: 16, gap: 12 },
    photoCard: { borderRadius: 20, overflow: 'hidden', backgroundColor: '#e2e8f0' },
    photo: { width: '100%', height: 220 },
    photoBadge: {
        position: 'absolute', bottom: 12, left: 12,
        flexDirection: 'row', alignItems: 'center', gap: 5,
        backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20,
    },
    photoBadgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
    titleCard: {
        backgroundColor: '#fff', borderRadius: 18, padding: 18,
        borderWidth: 1, borderColor: '#E2E8F0',
    },
    surveyTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 8 },
    idRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    surveyId: { color: '#94A3B8', fontWeight: '600', fontSize: 13 },
    card: { backgroundColor: '#fff', borderRadius: 18, padding: 18, borderWidth: 1, borderColor: '#E2E8F0' },
    cardTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginBottom: 14 },
    infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 14 },
    infoIconBox: {
        width: 34, height: 34, borderRadius: 10,
        backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    },
    infoLabel: { color: '#94A3B8', fontWeight: '600', fontSize: 12, marginBottom: 2 },
    infoValue: { color: '#0F172A', fontWeight: '600', fontSize: 14, lineHeight: 20 },
    btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: 16 },
    btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    btnPrimary: { backgroundColor: '#2563EB' },
    btnGreen: { backgroundColor: '#16A34A' },
});
