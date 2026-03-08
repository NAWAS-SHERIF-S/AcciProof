import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { getHistory } from '../services/api';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function HistoryScreen() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        try {
            setLoading(true);
            const data = await getHistory();
            setHistory(data);
        } catch (e) {
            Alert.alert("Error", "Could not load history.");
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="calendar-outline" size={16} color="#94a3b8" />
                    <Text style={styles.time}>{new Date(item.timestamp).toLocaleString()}</Text>
                </View>
                <View style={styles.severityBadge(item.severity)}>
                    <Text style={styles.severityText(item.severity)}>
                        {item.severity === 2 ? 'SEVERE' : (item.severity === 1 ? 'MINOR' : 'UNKNOWN')}
                    </Text>
                </View>
            </View>

            <View style={styles.cardBody}>
                <Ionicons name="location" size={16} color="#3b82f6" />
                <Text style={styles.locationText}>
                    {item.latitude?.toFixed(4)}, {item.longitude?.toFixed(4)}
                </Text>
            </View>

            {item.has_evidence ? (
                <TouchableOpacity style={styles.evidenceBtn} activeOpacity={0.8}>
                    <Ionicons name="lock-closed" size={16} color="white" style={{ marginRight: 8 }} />
                    <Text style={styles.evidenceBtnText}>View Encrypted Evidence</Text>
                </TouchableOpacity>
            ) : (
                <View style={styles.noEvidenceBox}>
                    <Ionicons name="document-text-outline" size={14} color="#64748b" />
                    <Text style={styles.noEvidence}>No Evidence Attached</Text>
                </View>
            )}
        </View>
    );

    return (
        <LinearGradient colors={['#0f172a', '#1e293b']} style={styles.container}>
            <Text style={styles.pageTitle}>Incident Log</Text>
            {loading ? (
                <Text style={styles.loadingText}>Loading history...</Text>
            ) : history.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="shield-checkmark-outline" size={60} color="#334155" />
                    <Text style={styles.emptyText}>No incidents recorded yet.</Text>
                    <Text style={styles.emptySubText}>Your journey is safe and secure.</Text>
                </View>
            ) : (
                <FlatList
                    data={history}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderItem}
                    onRefresh={loadHistory}
                    refreshing={loading}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    pageTitle: { fontSize: 24, fontWeight: '900', color: '#ffffff', marginBottom: 20, marginTop: 10, letterSpacing: 0.5 },

    card: {
        backgroundColor: 'rgba(255,255,255,0.03)',
        padding: 16,
        borderRadius: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)'
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    time: { color: '#e2e8f0', fontWeight: '600', fontSize: 13, marginLeft: 6 },

    severityBadge: (level) => ({
        backgroundColor: level === 2 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
        paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
        borderWidth: 1, borderColor: level === 2 ? 'rgba(239, 68, 68, 0.3)' : 'rgba(245, 158, 11, 0.3)'
    }),
    severityText: (level) => ({
        color: level === 2 ? '#f87171' : '#fbbf24', fontSize: 10, fontWeight: 'bold', letterSpacing: 1
    }),

    cardBody: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, backgroundColor: 'rgba(0,0,0,0.2)', padding: 10, borderRadius: 8 },
    locationText: { color: '#94a3b8', fontSize: 13, marginLeft: 6 },

    evidenceBtn: {
        flexDirection: 'row', backgroundColor: '#3b82f6',
        padding: 12, borderRadius: 10, alignItems: 'center', justifyContent: 'center'
    },
    evidenceBtnText: { color: 'white', fontWeight: 'bold', fontSize: 13, letterSpacing: 0.5 },

    noEvidenceBox: {
        flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.02)',
        padding: 10, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', borderStyle: 'dashed'
    },
    noEvidence: { color: '#64748b', fontSize: 12, fontStyle: 'italic', marginLeft: 6 },

    loadingText: { color: '#94a3b8', textAlign: 'center', marginTop: 20 },
    emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
    emptyText: { color: '#e2e8f0', fontSize: 18, fontWeight: 'bold', marginTop: 15 },
    emptySubText: { color: '#64748b', fontSize: 14, marginTop: 5 }
});
