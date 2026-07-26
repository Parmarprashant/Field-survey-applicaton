import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    Pressable,
    StyleSheet,
    ActivityIndicator,
    TextInput,
    Alert,
    Linking,
    StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Contacts from 'expo-contacts';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { updateDraft } from '@/utils/surveyDraft';
import { Colors, Shadows } from '@/constants/theme';

export default function ContactsScreen() {
    const [permission, setPermission] = useState<Contacts.PermissionResponse | null>(null);
    const [contacts, setContacts] = useState<Contacts.Contact[]>([]);
    const [filtered, setFiltered] = useState<Contacts.Contact[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadContacts(); }, []);

    useEffect(() => {
        if (!search.trim()) { setFiltered(contacts); return; }
        const query = search.toLowerCase();
        setFiltered(
            contacts.filter((c) =>
                (c.name ?? '').toLowerCase().includes(query) ||
                c.phoneNumbers?.some((p) => p.number?.toLowerCase().includes(query))
            )
        );
    }, [search, contacts]);

    const loadContacts = async () => {
        setLoading(true);
        try {
            const perm = await Contacts.requestPermissionsAsync();
            setPermission(perm);
            if (perm.status !== 'granted') { setContacts([]); setFiltered([]); return; }
            const result = await Contacts.getContactsAsync({ fields: [Contacts.Fields.PhoneNumbers] });
            const sorted = result.data.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
            setContacts(sorted);
            setFiltered(sorted);
        } catch {
            setContacts([]); setFiltered([]);
        } finally {
            setLoading(false);
        }
    };

    const copyNumber = async (phone: string | undefined) => {
        const value = phone ?? 'No Number';
        await Clipboard.setStringAsync(value);
        Alert.alert('Copied', `${value} copied to clipboard.`);
    };

    const selectContact = (name: string, phone: string) => {
        updateDraft({ contactName: name, contactPhone: phone });
        router.back();
    };

    const renderContact = ({ item }: { item: Contacts.Contact }) => {
        const phone = item.phoneNumbers?.[0]?.number ?? 'No Number';
        const initial = item.name?.charAt(0).toUpperCase() ?? '?';
        return (
            <View style={styles.contactCard}>
                <View style={styles.contactInfo}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{initial}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.contactName} numberOfLines={1}>{item.name ?? 'Unnamed'}</Text>
                        <Text style={styles.contactPhone}>{phone}</Text>
                    </View>
                </View>
                <View style={styles.contactActions}>
                    <Pressable style={styles.copyBtn} onPress={() => copyNumber(item.phoneNumbers?.[0]?.number)}>
                        <Ionicons name="copy-outline" size={16} color={Colors.light.primary} />
                    </Pressable>
                    <Pressable onPress={() => selectContact(item.name ?? 'Unnamed', phone)}>
                        <LinearGradient
                            colors={['#3B82F6', '#2563EB']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.selectBtn}
                        >
                            <Text style={styles.selectText}>Select</Text>
                        </LinearGradient>
                    </Pressable>
                </View>
            </View>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.centered}>
                <ActivityIndicator size="large" color="#2563EB" />
                <Text style={styles.loadingText}>Loading contacts…</Text>
            </SafeAreaView>
        );
    }

    if (permission?.status !== 'granted') {
        const canAskAgain = permission?.canAskAgain ?? true;
        return (
            <SafeAreaView style={styles.centered}>
                <View style={styles.permissionIcon}>
                    <Ionicons name="people" size={38} color="#2563EB" />
                </View>
                <Text style={styles.permissionTitle}>Contacts Access Needed</Text>
                <Text style={styles.permissionMessage}>
                    Allow access to your contacts so you can attach a client to your survey.
                </Text>
                <Pressable style={styles.permissionButton} onPress={canAskAgain ? loadContacts : () => Linking.openSettings()}>
                    <Ionicons name={canAskAgain ? 'people' : 'settings-sharp'} size={18} color="#fff" />
                    <Text style={styles.permissionButtonText}>{canAskAgain ? 'Allow Contacts' : 'Open Settings'}</Text>
                </Pressable>
                <Pressable style={styles.dismissButton} onPress={() => router.back()}>
                    <Text style={styles.dismissText}>Go Back</Text>
                </Pressable>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.header}>
                <Pressable style={styles.closeBtn} onPress={() => router.back()} hitSlop={8}>
                    <Ionicons name="close" size={22} color="#0F172A" />
                </Pressable>
                <View>
                    <Text style={styles.headerTitle}>Select Contact</Text>
                    <Text style={styles.headerSub}>{filtered.length} contacts</Text>
                </View>
                <Pressable style={styles.refreshBtn} onPress={loadContacts} hitSlop={8}>
                    <Ionicons name="refresh" size={18} color="#2563EB" />
                </Pressable>
            </View>

            <View style={styles.searchWrapper}>
                <Ionicons name="search" size={18} color="#94A3B8" style={styles.searchIcon} />
                <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search by name or number"
                    placeholderTextColor="#94A3B8"
                    style={styles.searchInput}
                />
                {search.length > 0 && (
                    <Pressable onPress={() => setSearch('')} hitSlop={8}>
                        <Ionicons name="close-circle" size={18} color="#94A3B8" />
                    </Pressable>
                )}
            </View>

            {filtered.length === 0 ? (
                <View style={styles.emptyBox}>
                    <Ionicons name="person-outline" size={40} color="#CBD5E1" />
                    <Text style={styles.emptyTitle}>No contacts found</Text>
                    <Text style={styles.emptySubtitle}>Try a different search term.</Text>
                </View>
            ) : (
                <FlatList
                    data={filtered}
                    keyExtractor={(_, i) => `contact-${i}`}
                    renderItem={renderContact}
                    contentContainerStyle={styles.list}
                    onRefresh={loadContacts}
                    refreshing={loading}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F4F7FB' },
    centered: { flex: 1, backgroundColor: '#F4F7FB', alignItems: 'center', justifyContent: 'center', padding: 32 },
    loadingText: { marginTop: 12, color: '#64748B' },
    permissionIcon: {
        width: 88, height: 88, borderRadius: 28,
        backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 24,
    },
    permissionTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 12, textAlign: 'center' },
    permissionMessage: { color: '#64748B', textAlign: 'center', lineHeight: 22, marginBottom: 32 },
    permissionButton: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: '#2563EB', paddingHorizontal: 28, paddingVertical: 16, borderRadius: 16, marginBottom: 12,
    },
    permissionButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
    dismissButton: { paddingVertical: 12 },
    dismissText: { color: '#64748B', fontWeight: '600' },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 16, paddingVertical: 14,
        backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
        alignSelf: 'center', width: '100%', maxWidth: 800,
    },
    closeBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
    refreshBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', textAlign: 'center' },
    headerSub: { fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 2 },
    searchWrapper: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0',
        margin: 16, paddingHorizontal: 14, paddingVertical: 2,
        alignSelf: 'center', width: '90%', maxWidth: 800,
    },
    searchIcon: { marginRight: 8 },
    searchInput: { flex: 1, fontSize: 15, color: '#0F172A', paddingVertical: 13 },
    list: { paddingHorizontal: 20, paddingBottom: 100, alignSelf: 'center', width: '100%', maxWidth: 800 },
    contactCard: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#fff', borderRadius: 24, padding: 16,
        borderWidth: 0, marginBottom: 12, ...Shadows.soft,
    },
    contactInfo: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 10, gap: 14 },
    avatar: { width: 52, height: 52, borderRadius: 18, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    avatarText: { color: '#fff', fontSize: 20, fontWeight: '800' },
    contactName: { fontSize: 16, fontWeight: '700', color: '#0F172A', letterSpacing: -0.2 },
    contactPhone: { marginTop: 4, color: '#64748B', fontSize: 14, fontWeight: '500' },
    contactActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    copyBtn: { width: 42, height: 42, borderRadius: 16, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', borderWidth: 0, ...Shadows.soft },
    selectBtn: { borderRadius: 16, paddingHorizontal: 18, paddingVertical: 12, ...Shadows.soft },
    selectText: { color: '#fff', fontWeight: '700', fontSize: 14 },
    emptyBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 8 },
    emptyTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginTop: 8 },
    emptySubtitle: { color: '#64748B', textAlign: 'center' },
});
