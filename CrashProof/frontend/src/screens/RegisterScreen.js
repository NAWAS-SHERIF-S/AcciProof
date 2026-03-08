import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, Alert, ScrollView } from 'react-native';
import { registerUser } from '../services/api';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function RegisterScreen({ navigation, setUserId }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!name || !email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            const data = await registerUser(name, email, password);
            if (data.user_id) {
                if (Platform.OS === 'web') {
                    window.alert('Success: Account created! Please sign in with your new credentials.');
                } else {
                    Alert.alert('Success', 'Account created! Please sign in.');
                }
                navigation.navigate('Login'); // Redirect to Login instead of auto-logging in
            }
        } catch (error) {
            const errorMsg = error.response?.data?.error || 'Could not connect to server.';
            if (Platform.OS === 'web') {
                window.alert(`Registration Failed: ${errorMsg}`);
            } else {
                Alert.alert('Registration Failed', errorMsg);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <LinearGradient colors={['#0f172a', '#1e293b']} style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                    <View style={styles.headerContainer}>
                        <Ionicons name="shield-checkmark" size={50} color="#3b82f6" style={{ marginBottom: 10 }} />
                        <Text style={styles.logo}>Create Account</Text>
                        <Text style={styles.subtitle}>Join AcciProof to securely track and store your evidence.</Text>
                    </View>

                    <View style={styles.form}>
                        <Text style={styles.label}>Full Name</Text>
                        <View style={styles.inputContainer}>
                            <Ionicons name="person-outline" size={20} color="#64748b" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="John Doe"
                                placeholderTextColor="#64748b"
                                value={name}
                                onChangeText={setName}
                            />
                        </View>

                        <Text style={styles.label}>Email Address</Text>
                        <View style={styles.inputContainer}>
                            <Ionicons name="mail-outline" size={20} color="#64748b" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="john@example.com"
                                placeholderTextColor="#64748b"
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />
                        </View>

                        <Text style={styles.label}>Password</Text>
                        <View style={styles.inputContainer}>
                            <Ionicons name="lock-closed-outline" size={20} color="#64748b" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="••••••••"
                                placeholderTextColor="#64748b"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                            />
                        </View>

                        <TouchableOpacity activeOpacity={0.8} onPress={handleRegister} disabled={loading} style={{ marginTop: 10 }}>
                            <LinearGradient colors={['#3b82f6', '#2563eb']} style={styles.mainBtn}>
                                {loading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <>
                                        <Text style={styles.mainBtnText}>REGISTER</Text>
                                        <Ionicons name="arrow-forward" size={20} color="white" style={{ marginLeft: 8 }} />
                                    </>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.goBack()}>
                            <Text style={styles.linkText}>Already have an account? <Text style={styles.linkHighlight}>Sign In</Text></Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { flexGrow: 1, padding: 30, justifyContent: 'center' },
    headerContainer: { marginBottom: 30, alignItems: 'center', marginTop: 20 },
    logo: { fontSize: 32, fontWeight: '900', color: '#ffffff', marginBottom: 10, letterSpacing: -0.5 },
    subtitle: { fontSize: 15, color: '#94a3b8', textAlign: 'center', lineHeight: 22 },
    form: {
        backgroundColor: 'rgba(255,255,255,0.03)',
        padding: 25,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)'
    },
    label: { fontSize: 13, fontWeight: '700', color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },

    inputContainer: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: 12, marginBottom: 20,
        paddingHorizontal: 15,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
    },
    inputIcon: { marginRight: 10 },
    input: { flex: 1, color: '#ffffff', height: 55, fontSize: 16 },

    mainBtn: { flexDirection: 'row', padding: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    mainBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },

    linkBtn: { marginTop: 20, alignItems: 'center' },
    linkText: { color: '#94a3b8', fontSize: 14 },
    linkHighlight: { color: '#3b82f6', fontWeight: 'bold' }
});
