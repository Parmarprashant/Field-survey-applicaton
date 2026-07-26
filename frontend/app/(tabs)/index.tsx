import React, { useCallback, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    View,
    Pressable,
    StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { loadSurveys, SurveyItem } from '@/utils/storage';
import { loadProfile } from '@/utils/profileStorage';
import { Colors, Shadows } from '@/constants/theme';

const PRIORITY_COLOR: Record<string, string> = {
    High:   '#DC2626',
    Medium: '#D97706',
    Low:    '#16A34A',
};

function isThisWeek(ts: number) {
    return Date.now() - ts <= 7 * 24 * 60 * 60 * 1000;
}

export default function Dashboard() {
    const [name, setName]       = useState('');
    const [surveys, setSurveys] = useState<SurveyItem[]>([]);
    const insets                = useSafeAreaInsets();

    useFocusEffect(
        useCallback(() => {
            let active = true;
            (async () => {
                const [profile, saved] = await Promise.all([loadProfile(), loadSurveys()]);
                if (!active) return;
                setName(profile.name);
                setSurveys(saved);
            })();
            return () => { active = false; };
        }, [])
    );

    const total       = surveys.length;
    const thisWeek    = surveys.filter((s) => isThisWeek(s.createdAt)).length;
    const highPri     = surveys.filter((s) => s.priority === 'High').length;
    const recent      = surveys.slice(0, 3);
    const greeting    = name || 'Field Agent';

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#2563EB" translucent />

            {/* Gradient hero header */}
            <LinearGradient
                colors={['#1E3A8A', '#3B82F6', '#60A5FA']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.hero, { paddingTop: insets.top + 18 }]}
            >
                <View>
                    <Text style={styles.heroEyebrow}>Smart Survey</Text>
                    <Text style={styles.heroGreeting}>Hello, {greeting} 👋</Text>
                    <Text style={styles.heroSub}>Your field data, clear and connected.</Text>
                </View>
                <View style={styles.heroAvatar}>
                    <Text style={styles.heroAvatarText}>{greeting.charAt(0).toUpperCase()}</Text>
                </View>
            </LinearGradient>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Stats */}
                <View style={styles.statsRow}>
                    <StatCard value={total}    label="Total"     icon="documents-outline"    color="#2563EB" />
                    <StatCard value={thisWeek} label="This Week" icon="calendar-outline"     color="#7C3AED" />
                    <StatCard value={highPri}  label="High"      icon="alert-circle-outline" color="#DC2626" />
                </View>

                {/* Quick Actions */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Quick Actions</Text>
                    <View style={styles.actionsRow}>
                        <Pressable
                            style={[styles.actionBtn, { backgroundColor: '#2563EB' }]}
                            onPress={() => router.push('/(tabs)/survey')}
                        >
                            <View style={styles.actionBtnIcon}>
                                <Ionicons name="add-circle" size={22} color="#fff" />
                            </View>
                            <Text style={styles.actionBtnText}>New Survey</Text>
                        </Pressable>
                        <Pressable
                            style={[styles.actionBtn, { backgroundColor: '#0F172A' }]}
                            onPress={() => router.push('/camera')}
                        >
                            <View style={styles.actionBtnIcon}>
                                <Ionicons name="camera" size={22} color="#fff" />
                            </View>
                            <Text style={styles.actionBtnText}>Open Camera</Text>
                        </Pressable>
                    </View>
                </View>

                {/* Recent Surveys */}
                <View style={styles.card}>
                    <View style={styles.cardHeaderRow}>
                        <Text style={styles.cardTitle}>Recent Surveys</Text>
                        {surveys.length > 0 && (
                            <Pressable onPress={() => router.push('/(tabs)/history')}>
                                <Text style={styles.viewAll}>View All</Text>
                            </Pressable>
                        )}
                    </View>

                    {recent.length === 0 ? (
                        <View style={styles.emptyBox}>
                            <Ionicons name="document-outline" size={36} color="#CBD5E1" />
                            <Text style={styles.emptyTitle}>No surveys yet</Text>
                            <Text style={styles.emptySub}>Tap New Survey to get started.</Text>
                        </View>
                    ) : (
                        recent.map((item) => (
                            <Pressable
                                key={item.id}
                                style={styles.surveyRow}
                                onPress={() => router.push({ pathname: '/preview', params: { surveyId: item.id } })}
                            >
                                <View style={[styles.priorityDot, { backgroundColor: PRIORITY_COLOR[item.priority] ?? '#94A3B8' }]} />
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.surveyTitle} numberOfLines={1}>{item.siteName}</Text>
                                    <Text style={styles.surveySub}>{item.clientName} · {item.date}</Text>
                                </View>
                                <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
                            </Pressable>
                        ))
                    )}
                </View>

                {/* Nav shortcuts */}
                <View style={styles.navRow}>
                    <NavCard icon="time" label="History"  onPress={() => router.push('/(tabs)/history')} />
                    <NavCard icon="person" label="Profile" onPress={() => router.push('/(tabs)/profile')} />
                    <NavCard icon="location" label="Location" onPress={() => router.push('/location')} />
                </View>

                {/* Extra padding for floating tab bar */}
                <View style={{ height: 100 }} />
            </ScrollView>
        </View>
    );
}

function StatCard({ value, label, icon, color }: {
    value: number;
    label: string;
    icon: React.ComponentProps<typeof Ionicons>['name'];
    color: string;
}) {
    return (
        <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: `${color}15` }]}>
                <Ionicons name={icon} size={20} color={color} />
            </View>
            <Text style={[styles.statValue, { color }]}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );
}

function NavCard({ icon, label, onPress }: {
    icon: React.ComponentProps<typeof Ionicons>['name'];
    label: string;
    onPress: () => void;
}) {
    return (
        <Pressable style={styles.navCard} onPress={onPress}>
            <Ionicons name={icon} size={22} color="#2563EB" />
            <Text style={styles.navLabel}>{label}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.light.background },
    hero: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 24, paddingBottom: 32,
        borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
        alignSelf: 'center', width: '100%', maxWidth: 800,
        ...Shadows.medium,
    },
    heroEyebrow: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '700', letterSpacing: 1.5, marginBottom: 6 },
    heroGreeting: { color: '#fff', fontSize: 28, fontWeight: '800', marginBottom: 6, letterSpacing: -0.5 },
    heroSub: { color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '500' },
    heroAvatar: {
        width: 56, height: 56, borderRadius: 28,
        backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)',
    },
    heroAvatarText: { color: '#fff', fontSize: 24, fontWeight: '800' },
    content: { padding: 20, gap: 16, marginTop: -20, alignSelf: 'center', width: '100%', maxWidth: 800 },
    statsRow: { flexDirection: 'row', gap: 12 },
    statCard: {
        flex: 1, backgroundColor: '#fff', borderRadius: 20, padding: 16,
        alignItems: 'center', ...Shadows.soft, borderWidth: 0,
    },
    statIconBox: {
        width: 48, height: 48, borderRadius: 16,
        alignItems: 'center', justifyContent: 'center', marginBottom: 12,
    },
    statValue: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
    statLabel: { marginTop: 4, color: '#64748B', fontWeight: '600', fontSize: 12 },
    card: { backgroundColor: '#fff', borderRadius: 24, padding: 20, ...Shadows.soft, borderWidth: 0 },
    cardHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
    cardTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', letterSpacing: -0.3 },
    viewAll: { color: '#2563EB', fontWeight: '700', fontSize: 14 },
    actionsRow: { flexDirection: 'row', gap: 12 },
    actionBtn: {
        flex: 1, borderRadius: 20, padding: 16,
        alignItems: 'center', justifyContent: 'center', gap: 8,
        ...Shadows.soft,
    },
    actionBtnIcon: { marginBottom: 4 },
    actionBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    surveyRow: {
        flexDirection: 'row', alignItems: 'center', gap: 14,
        paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#F8FAFC',
    },
    priorityDot: { width: 12, height: 12, borderRadius: 6, flexShrink: 0 },
    surveyTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
    surveySub: { marginTop: 4, color: '#64748B', fontSize: 13, fontWeight: '500' },
    emptyBox: { alignItems: 'center', paddingVertical: 24, gap: 8 },
    emptyTitle: { fontSize: 16, fontWeight: '700', color: '#94A3B8' },
    emptySub: { color: '#CBD5E1', fontSize: 14 },
    navRow: { flexDirection: 'row', gap: 12 },
    navCard: {
        flex: 1, backgroundColor: '#fff', borderRadius: 20, padding: 16,
        alignItems: 'center', gap: 8, ...Shadows.soft, borderWidth: 0,
    },
    navLabel: { color: '#0F172A', fontWeight: '700', fontSize: 13 },
});
