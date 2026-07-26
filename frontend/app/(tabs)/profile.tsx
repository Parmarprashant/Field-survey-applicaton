import React, { useCallback, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    TextInput,
    ScrollView,
    Alert,
    StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import {
    loadProfile, saveProfile, clearProfile,
    getInitial, UserProfile, DEFAULT_PROFILE,
} from '@/utils/profileStorage';
import { loadSurveys } from '@/utils/storage';

export default function ProfileScreen() {
    const [profile, setProfile]       = useState<UserProfile>(DEFAULT_PROFILE);
    const [draft, setDraft]           = useState<UserProfile>(DEFAULT_PROFILE);
    const [editing, setEditing]       = useState(false);
    const [totalSurveys, setTotal]    = useState(0);
    const [highPriority, setHighPri]  = useState(0);

    useFocusEffect(
        useCallback(() => {
            let active = true;
            (async () => {
                const [p, surveys] = await Promise.all([loadProfile(), loadSurveys()]);
                if (!active) return;
                setProfile(p);
                setTotal(surveys.length);
                setHighPri(surveys.filter((s) => s.priority === 'High').length);
            })();
            return () => { active = false; };
        }, [])
    );

    const startEdit = () => { setDraft(profile); setEditing(true); };
    const cancelEdit = () => setEditing(false);

    const handleSave = async () => {
        const cleaned: UserProfile = {
            name:  draft.name.trim(),
            email: draft.email.trim(),
            phone: draft.phone.trim(),
            role:  draft.role.trim() || DEFAULT_PROFILE.role,
        };
        await saveProfile(cleaned);
        setProfile(cleaned);
        setEditing(false);
    };

    const handleSignOut = () => {
        Alert.alert('Sign Out', 'Clear your local profile data?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Sign Out', style: 'destructive',
                onPress: async () => {
                    await clearProfile();
                    setProfile({ ...DEFAULT_PROFILE });
                    setEditing(false);
                },
            },
        ]);
    };

    const initial = getInitial(profile.name);
    const displayName = profile.name || 'Field Agent';

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.pageHeader}>
                <Text style={styles.pageTitle}>Profile</Text>
                <Text style={styles.pageSub}>Your account and stats</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Avatar + name */}
                <View style={styles.heroCard}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{initial}</Text>
                    </View>
                    <Text style={styles.heroName}>{displayName}</Text>
                    <View style={styles.rolePill}>
                        <Ionicons name="briefcase-outline" size={13} color="#2563EB" />
                        <Text style={styles.roleText}>{profile.role || DEFAULT_PROFILE.role}</Text>
                    </View>
                </View>

                {/* Stats */}
                <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>{totalSurveys}</Text>
                        <Text style={styles.statLabel}>Surveys</Text>
                    </View>
                    <View style={[styles.statCard, { borderColor: '#FECACA' }]}>
                        <Text style={[styles.statValue, { color: '#DC2626' }]}>{highPriority}</Text>
                        <Text style={styles.statLabel}>High Priority</Text>
                    </View>
                </View>

                {/* Info / Edit card */}
                <View style={styles.card}>
                    <View style={styles.cardHeaderRow}>
                        <Text style={styles.cardTitle}>Account Info</Text>
                        {!editing && (
                            <Pressable style={styles.editTrigger} onPress={startEdit}>
                                <Ionicons name="create-outline" size={16} color="#2563EB" />
                                <Text style={styles.editTriggerText}>Edit</Text>
                            </Pressable>
                        )}
                    </View>

                    {editing ? (
                        <>
                            <Field label="Name" icon="person-outline">
                                <TextInput
                                    style={styles.input}
                                    value={draft.name}
                                    onChangeText={(t) => setDraft({ ...draft, name: t })}
                                    placeholder="Your name"
                                    placeholderTextColor="#94A3B8"
                                />
                            </Field>
                            <Field label="Email" icon="mail-outline">
                                <TextInput
                                    style={styles.input}
                                    value={draft.email}
                                    onChangeText={(t) => setDraft({ ...draft, email: t })}
                                    placeholder="you@example.com"
                                    placeholderTextColor="#94A3B8"
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                />
                            </Field>
                            <Field label="Phone" icon="call-outline">
                                <TextInput
                                    style={styles.input}
                                    value={draft.phone}
                                    onChangeText={(t) => setDraft({ ...draft, phone: t })}
                                    placeholder="Phone number"
                                    placeholderTextColor="#94A3B8"
                                    keyboardType="phone-pad"
                                />
                            </Field>
                            <Field label="Role" icon="briefcase-outline">
                                <TextInput
                                    style={[styles.input, { marginBottom: 0 }]}
                                    value={draft.role}
                                    onChangeText={(t) => setDraft({ ...draft, role: t })}
                                    placeholder="Role / title"
                                    placeholderTextColor="#94A3B8"
                                />
                            </Field>
                            <View style={styles.editActions}>
                                <Pressable style={[styles.editBtn, styles.cancelBtn]} onPress={cancelEdit}>
                                    <Text style={styles.cancelBtnText}>Cancel</Text>
                                </Pressable>
                                <Pressable style={[styles.editBtn, styles.saveBtn]} onPress={handleSave}>
                                    <Ionicons name="checkmark" size={16} color="#fff" />
                                    <Text style={styles.saveBtnText}>Save</Text>
                                </Pressable>
                            </View>
                        </>
                    ) : (
                        <>
                            <InfoRow icon="mail-outline" label="Email" value={profile.email || 'Not set'} />
                            <InfoRow icon="call-outline" label="Phone" value={profile.phone || 'Not set'} />
                        </>
                    )}
                </View>

                {/* Sign Out */}
                <Pressable style={styles.signOutBtn} onPress={handleSignOut}>
                    <Ionicons name="log-out-outline" size={18} color="#DC2626" />
                    <Text style={styles.signOutText}>Sign Out</Text>
                </Pressable>

                <View style={{ height: 32 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

function Field({ label, icon, children }: { label: string; icon: React.ComponentProps<typeof Ionicons>['name']; children: React.ReactNode }) {
    return (
        <View style={styles.fieldWrapper}>
            <View style={styles.fieldLabel}>
                <Ionicons name={icon} size={14} color="#64748B" />
                <Text style={styles.fieldLabelText}>{label}</Text>
            </View>
            {children}
        </View>
    );
}

function InfoRow({ icon, label, value }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; value: string }) {
    return (
        <View style={styles.infoRow}>
            <View style={styles.infoIconBox}>
                <Ionicons name={icon} size={16} color="#2563EB" />
            </View>
            <View>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F4F7FB' },
    pageHeader: {
        paddingHorizontal: 20, paddingTop: 16, paddingBottom: 14,
        backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    },
    pageTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
    pageSub: { marginTop: 2, color: '#64748B', fontSize: 14 },
    content: { padding: 16, gap: 12 },
    heroCard: {
        backgroundColor: '#fff', borderRadius: 20, padding: 24,
        alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0',
    },
    avatar: {
        width: 80, height: 80, borderRadius: 24,
        backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center', marginBottom: 14,
    },
    avatarText: { color: '#fff', fontSize: 30, fontWeight: '800' },
    heroName: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 8 },
    rolePill: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: '#EFF6FF', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
        borderWidth: 1, borderColor: '#BFDBFE',
    },
    roleText: { color: '#2563EB', fontWeight: '700', fontSize: 13 },
    statsRow: { flexDirection: 'row', gap: 12 },
    statCard: {
        flex: 1, backgroundColor: '#fff', borderRadius: 18, padding: 20,
        alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0',
    },
    statValue: { fontSize: 30, fontWeight: '800', color: '#2563EB' },
    statLabel: { marginTop: 4, color: '#64748B', fontWeight: '600', fontSize: 13 },
    card: { backgroundColor: '#fff', borderRadius: 20, padding: 18, borderWidth: 1, borderColor: '#E2E8F0' },
    cardHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
    cardTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
    editTrigger: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        backgroundColor: '#EFF6FF', paddingHorizontal: 12, paddingVertical: 7,
        borderRadius: 10, borderWidth: 1, borderColor: '#BFDBFE',
    },
    editTriggerText: { color: '#2563EB', fontWeight: '700', fontSize: 13 },
    infoRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
    infoIconBox: {
        width: 38, height: 38, borderRadius: 12,
        backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center',
    },
    infoLabel: { color: '#94A3B8', fontSize: 12, fontWeight: '600', marginBottom: 2 },
    infoValue: { color: '#0F172A', fontSize: 15, fontWeight: '600' },
    fieldWrapper: { marginBottom: 14 },
    fieldLabel: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 7 },
    fieldLabelText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
    input: {
        backgroundColor: '#F8FAFC', borderRadius: 13, borderWidth: 1, borderColor: '#E2E8F0',
        paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#0F172A',
    },
    editActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
    editBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 14, borderRadius: 14 },
    cancelBtn: { backgroundColor: '#F1F5F9' },
    cancelBtnText: { color: '#475569', fontWeight: '700' },
    saveBtn: { backgroundColor: '#2563EB' },
    saveBtnText: { color: '#fff', fontWeight: '700' },
    signOutBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        backgroundColor: '#FEE2E2', paddingVertical: 16, borderRadius: 16,
        borderWidth: 1, borderColor: '#FECACA',
    },
    signOutText: { color: '#DC2626', fontWeight: '700', fontSize: 15 },
});
