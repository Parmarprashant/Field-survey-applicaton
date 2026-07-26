import React, { useCallback, useMemo, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    Pressable,
    Alert,
    ActivityIndicator,
    StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { loadSurveys, deleteSurvey, SurveyItem } from '@/utils/storage';
import { Ionicons } from '@expo/vector-icons';

const PRIORITIES = ['All', 'Low', 'Medium', 'High'] as const;

const PRIORITY_STYLE: Record<string, { color: string; bg: string }> = {
    High:   { color: '#DC2626', bg: '#FEE2E2' },
    Medium: { color: '#D97706', bg: '#FEF3C7' },
    Low:    { color: '#16A34A', bg: '#DCFCE7' },
};

export default function HistoryScreen() {
    const router = useRouter();
    const [surveys, setSurveys]   = useState<SurveyItem[]>([]);
    const [search, setSearch]     = useState('');
    const [filter, setFilter]     = useState<string>('All');
    const [loading, setLoading]   = useState(true);

    useFocusEffect(
        useCallback(() => {
            fetchHistory();
        }, [])
    );

    const fetchHistory = async () => {
        setLoading(true);
        const saved = await loadSurveys();
        setSurveys(saved);
        setLoading(false);
    };

    const handleDelete = (id: string) => {
        Alert.alert('Delete Survey', 'Remove this survey permanently?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    const updated = await deleteSurvey(id);
                    setSurveys(updated);
                },
            },
        ]);
    };

    const filteredSurveys = useMemo(() => {
        return surveys.filter((s) => {
            const q = search.toLowerCase();
            const matchSearch =
                s.siteName.toLowerCase().includes(q) ||
                s.clientName.toLowerCase().includes(q) ||
                s.id.toLowerCase().includes(q);
            const matchFilter = filter === 'All' || s.priority === filter;
            return matchSearch && matchFilter;
        });
    }, [search, filter, surveys]);

    const renderSurvey = ({ item }: { item: SurveyItem }) => {
        const ps = PRIORITY_STYLE[item.priority] ?? { color: '#64748B', bg: '#F1F5F9' };
        return (
            <Pressable
                style={styles.surveyCard}
                onPress={() => router.push(`/preview?surveyId=${item.id}`)}
            >
                <View style={styles.surveyCardLeft}>
                    <View style={[styles.priorityDot, { backgroundColor: ps.color }]} />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.surveyTitle} numberOfLines={1}>{item.siteName}</Text>
                        <Text style={styles.surveyClient} numberOfLines={1}>{item.clientName}</Text>
                        <View style={styles.surveyMeta}>
                            <View style={[styles.priorityTag, { backgroundColor: ps.bg }]}>
                                <Text style={[styles.priorityTagText, { color: ps.color }]}>{item.priority}</Text>
                            </View>
                            <Text style={styles.surveyDate}>{item.date}</Text>
                            <Text style={styles.surveyId}>{item.id}</Text>
                        </View>
                    </View>
                </View>
                <Pressable
                    style={styles.deleteBtn}
                    onPress={() => handleDelete(item.id)}
                    hitSlop={8}
                >
                    <Ionicons name="trash-outline" size={17} color="#DC2626" />
                </Pressable>
            </Pressable>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Survey History</Text>
                    <Text style={styles.headerSub}>
                        {surveys.length} {surveys.length === 1 ? 'survey' : 'surveys'} saved
                    </Text>
                </View>
                <Pressable style={styles.refreshBtn} onPress={fetchHistory} hitSlop={8}>
                    <Ionicons name="refresh" size={18} color="#2563EB" />
                </Pressable>
            </View>

            {/* Search */}
            <View style={styles.searchWrapper}>
                <Ionicons name="search" size={16} color="#94A3B8" />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search surveys…"
                    placeholderTextColor="#94A3B8"
                    value={search}
                    onChangeText={setSearch}
                />
                {search.length > 0 && (
                    <Pressable onPress={() => setSearch('')} hitSlop={8}>
                        <Ionicons name="close-circle" size={16} color="#94A3B8" />
                    </Pressable>
                )}
            </View>

            {/* Filters */}
            <View style={styles.filterRow}>
                {PRIORITIES.map((p) => (
                    <Pressable
                        key={p}
                        style={[styles.filterBtn, filter === p && styles.filterBtnActive]}
                        onPress={() => setFilter(p)}
                    >
                        <Text style={[styles.filterText, filter === p && styles.filterTextActive]}>{p}</Text>
                    </Pressable>
                ))}
            </View>

            {loading ? (
                <View style={styles.loadingBox}>
                    <ActivityIndicator size="large" color="#2563EB" />
                    <Text style={styles.loadingText}>Loading surveys…</Text>
                </View>
            ) : filteredSurveys.length === 0 ? (
                <View style={styles.emptyBox}>
                    <Ionicons name="document-outline" size={48} color="#CBD5E1" />
                    <Text style={styles.emptyTitle}>
                        {surveys.length === 0 ? 'No surveys yet' : 'No matches found'}
                    </Text>
                    <Text style={styles.emptySub}>
                        {surveys.length === 0
                            ? 'Create your first survey from the New Survey tab.'
                            : 'Try adjusting your search or filter.'}
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={filteredSurveys}
                    keyExtractor={(item) => item.id}
                    renderItem={renderSurvey}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F4F7FB' },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 20, paddingVertical: 16,
        backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
    headerSub: { marginTop: 2, color: '#64748B', fontSize: 13 },
    refreshBtn: {
        width: 42, height: 42, borderRadius: 13,
        backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: '#BFDBFE',
    },
    searchWrapper: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0',
        marginHorizontal: 16, marginTop: 14, marginBottom: 10,
        paddingHorizontal: 14, paddingVertical: 2,
    },
    searchInput: { flex: 1, fontSize: 15, color: '#0F172A', paddingVertical: 11 },
    filterRow: {
        flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 12,
    },
    filterBtn: {
        paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
        backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0',
    },
    filterBtnActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
    filterText: { color: '#64748B', fontWeight: '600', fontSize: 13 },
    filterTextActive: { color: '#fff' },
    list: { paddingHorizontal: 16, paddingBottom: 32 },
    surveyCard: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#fff', borderRadius: 18, padding: 16,
        borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 10, gap: 12,
    },
    surveyCardLeft: { flexDirection: 'row', alignItems: 'flex-start', flex: 1, gap: 12 },
    priorityDot: { width: 10, height: 10, borderRadius: 5, marginTop: 5, flexShrink: 0 },
    surveyTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginBottom: 2 },
    surveyClient: { fontSize: 13, color: '#64748B', marginBottom: 8 },
    surveyMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
    priorityTag: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
    priorityTagText: { fontSize: 12, fontWeight: '700' },
    surveyDate: { color: '#94A3B8', fontSize: 12 },
    surveyId: { color: '#CBD5E1', fontSize: 11, fontWeight: '600' },
    deleteBtn: {
        width: 38, height: 38, borderRadius: 12,
        backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: '#FECACA',
    },
    loadingBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
    loadingText: { color: '#64748B' },
    emptyBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 8 },
    emptyTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginTop: 12 },
    emptySub: { color: '#64748B', textAlign: 'center', lineHeight: 22 },
});
