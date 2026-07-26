import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    Pressable,
    StyleSheet,
    ActivityIndicator,
    Alert,
    Linking,
    StatusBar,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { updateDraft } from '@/utils/surveyDraft';
import { Colors, Shadows } from '@/constants/theme';

export default function LocationScreen() {
    const [permissionStatus, setPermissionStatus] = useState<Location.PermissionStatus | null>(null);
    const [canAskAgain, setCanAskAgain] = useState(true);
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                const { status, canAskAgain: ask } = await Location.getForegroundPermissionsAsync();
                if (!active) return;
                setPermissionStatus(status);
                setCanAskAgain(ask);
                if (status === Location.PermissionStatus.GRANTED) await fetchLocation();
            } catch (err) { console.warn(err); }
        })();
        return () => { active = false; };
    }, []);

    const requestPermission = async () => {
        try {
            const { status, granted, canAskAgain: ask } = await Location.requestForegroundPermissionsAsync();
            setPermissionStatus(status);
            setCanAskAgain(ask);
            if (granted) {
                await fetchLocation();
            } else if (!ask) {
                Alert.alert('Permission denied', 'Open Settings to enable location.', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Open Settings', onPress: () => Linking.openSettings() },
                ]);
            }
        } catch (err) { console.warn(err); }
    };

    const fetchLocation = async () => {
        setLoading(true);
        try {
            const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
            setLocation(loc);
        } catch {
            Alert.alert('Location error', 'Unable to fetch coordinates. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const copyLocation = async () => {
        if (!location) return;
        const val = `${location.coords.latitude.toFixed(6)}, ${location.coords.longitude.toFixed(6)}`;
        await Clipboard.setStringAsync(val);
        Alert.alert('Copied', 'Coordinates copied to clipboard.');
    };

    const useLocation = () => {
        if (!location) return;
        updateDraft({
            latitude: location.coords.latitude.toFixed(6),
            longitude: location.coords.longitude.toFixed(6),
            accuracy: location.coords.accuracy != null ? location.coords.accuracy.toFixed(1) : undefined,
        });
        router.back();
    };

    const isGranted = permissionStatus === Location.PermissionStatus.GRANTED;

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <Pressable style={styles.closeBtn} onPress={() => router.back()} hitSlop={8}>
                    <Ionicons name="close" size={22} color="#0F172A" />
                </Pressable>
                <View>
                    <Text style={styles.headerTitle}>Field Location</Text>
                    <Text style={styles.headerSub}>Capture GPS coordinates</Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Permission card */}
                {!isGranted && (
                    <View style={styles.permissionCard}>
                        <View style={styles.permissionIconBox}>
                            <Ionicons name="location" size={28} color="#2563EB" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.permissionCardTitle}>Location Access Needed</Text>
                            <Text style={styles.permissionCardSub}>
                                Allow location access to tag your survey with GPS coordinates.
                            </Text>
                        </View>
                    </View>
                )}

                {/* Status card */}
                <View style={styles.statusCard}>
                    <View style={styles.statusRow}>
                        <View style={[styles.statusDot, { backgroundColor: isGranted ? '#16A34A' : '#DC2626' }]} />
                        <Text style={styles.statusLabel}>Permission</Text>
                        <Text style={[styles.statusValue, { color: isGranted ? '#16A34A' : '#DC2626' }]}>
                            {permissionStatus ?? 'Checking…'}
                        </Text>
                    </View>
                    {location && !loading && (
                        <>
                            <View style={styles.divider} />
                            <View style={styles.coordRow}>
                                <View style={styles.coordItem}>
                                    <Text style={styles.coordLabel}>Latitude</Text>
                                    <Text style={styles.coordValue}>{location.coords.latitude.toFixed(6)}</Text>
                                </View>
                                <View style={styles.coordItem}>
                                    <Text style={styles.coordLabel}>Longitude</Text>
                                    <Text style={styles.coordValue}>{location.coords.longitude.toFixed(6)}</Text>
                                </View>
                            </View>
                            {location.coords.accuracy != null && (
                                <View style={styles.accuracyRow}>
                                    <Ionicons name="radio-button-on" size={14} color="#16A34A" />
                                    <Text style={styles.accuracyText}>
                                        Accuracy ±{location.coords.accuracy.toFixed(0)} m
                                    </Text>
                                </View>
                            )}
                        </>
                    )}
                </View>

                {loading && (
                    <View style={styles.loadingRow}>
                        <ActivityIndicator size="small" color="#2563EB" />
                        <Text style={styles.loadingText}>Fetching GPS coordinates…</Text>
                    </View>
                )}

                {/* Primary action */}
                <Pressable
                    onPress={isGranted ? fetchLocation : canAskAgain ? requestPermission : () => Linking.openSettings()}
                >
                    <LinearGradient
                        colors={['#3B82F6', '#2563EB']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.btnPrimaryGradient}
                    >
                        <Ionicons
                            name={isGranted ? 'refresh' : canAskAgain ? 'location' : 'settings-sharp'}
                            size={20}
                            color="#fff"
                        />
                        <Text style={styles.btnText}>
                            {isGranted ? 'Refresh Location' : canAskAgain ? 'Allow Location' : 'Open Settings'}
                        </Text>
                    </LinearGradient>
                </Pressable>

                {location && !loading && (
                    <>
                        <Pressable style={[styles.btn, styles.btnGreen]} onPress={useLocation}>
                            <Ionicons name="checkmark-circle" size={18} color="#fff" />
                            <Text style={styles.btnText}>Use This Location</Text>
                        </Pressable>
                        <Pressable style={[styles.btn, styles.btnSecondary]} onPress={copyLocation}>
                            <Ionicons name="copy-outline" size={18} color="#2563EB" />
                            <Text style={[styles.btnText, { color: '#2563EB' }]}>Copy Coordinates</Text>
                        </Pressable>
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F4F7FB' },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 16, paddingVertical: 14,
        backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
        alignSelf: 'center', width: '100%', maxWidth: 800,
    },
    closeBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', textAlign: 'center' },
    headerSub: { fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 2 },
    content: { padding: 20, gap: 16, alignSelf: 'center', width: '100%', maxWidth: 800 },
    permissionCard: {
        flexDirection: 'row', alignItems: 'center', gap: 14,
        backgroundColor: '#EFF6FF', borderRadius: 24, padding: 18,
        borderWidth: 0, ...Shadows.soft,
    },
    permissionIconBox: {
        width: 56, height: 56, borderRadius: 18,
        backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    },
    permissionCardTitle: { fontSize: 15, fontWeight: '700', color: '#1E40AF', marginBottom: 4 },
    permissionCardSub: { fontSize: 14, color: '#3B82F6', lineHeight: 20 },
    statusCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, borderWidth: 0, ...Shadows.soft },
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    statusDot: { width: 10, height: 10, borderRadius: 5 },
    statusLabel: { color: '#64748B', fontWeight: '600', flex: 1 },
    statusValue: { fontWeight: '700', fontSize: 15 },
    divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 14 },
    coordRow: { flexDirection: 'row', gap: 16 },
    coordItem: { flex: 1 },
    coordLabel: { color: '#94A3B8', fontWeight: '600', fontSize: 12, marginBottom: 4 },
    coordValue: { color: '#0F172A', fontWeight: '700', fontSize: 16 },
    accuracyRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
    accuracyText: { color: '#16A34A', fontWeight: '600', fontSize: 13 },
    loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
    loadingText: { color: '#64748B' },
    btn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: 8, paddingVertical: 18, borderRadius: 20,
        ...Shadows.soft,
    },
    btnPrimaryGradient: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: 8, paddingVertical: 18, borderRadius: 20,
        ...Shadows.medium,
    },
    btnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
    btnGreen: { backgroundColor: '#10B981' },
    btnSecondary: { backgroundColor: '#fff', borderWidth: 0, ...Shadows.soft },
});
