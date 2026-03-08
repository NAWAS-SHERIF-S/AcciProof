import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function ContactsScreen() {
    const [contacts, setContacts] = useState([]);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');

    useEffect(() => {
        loadContacts();
    }, []);

    const loadContacts = async () => {
        try {
            const saved = await AsyncStorage.getItem('@contacts');
            if (saved) setContacts(JSON.parse(saved));
        } catch (e) {
            console.log('Failed to load contacts');
        }
    };

    const saveContacts = async (newContacts) => {
        try {
            await AsyncStorage.setItem('@contacts', JSON.stringify(newContacts));
            setContacts(newContacts);
        } catch (e) {
            Alert.alert('Error saving contact');
        }
    };

    const addContact = () => {
        if (!name || !phone) {
            Alert.alert('Required', 'Please enter both name and phone number.');
            return;
        }

        const newContact = { id: Date.now().toString(), name, phone };
        saveContacts([...contacts, newContact]);
        setName('');
        setPhone('');
    };

    const deleteContact = (id) => {
        saveContacts(contacts.filter(c => c.id !== id));
    };

    return (
        <LinearGradient colors={['#0f172a', '#1e293b']} style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <Text style={styles.header}>Emergency Contacts</Text>
                <Text style={styles.sub}>These contacts will be notified automatically if a severe accident is detected.</Text>

                <View style={styles.addForm}>
                    <View style={styles.inputContainer}>
                        <Ionicons name="person-outline" size={20} color="#64748b" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Contact Name"
                            placeholderTextColor="#64748b"
                            value={name}
                            onChangeText={setName}
                        />
                    </View>
                    <View style={styles.inputContainer}>
                        <Ionicons name="call-outline" size={20} color="#64748b" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Phone Number"
                            placeholderTextColor="#64748b"
                            value={phone}
                            keyboardType="phone-pad"
                            onChangeText={setPhone}
                        />
                    </View>
                    <TouchableOpacity activeOpacity={0.8} onPress={addContact}>
                        <LinearGradient colors={['#3b82f6', '#2563eb']} style={styles.addBtn}>
                            <Ionicons name="add-circle-outline" size={20} color="white" style={{ marginRight: 8 }} />
                            <Text style={styles.addBtnText}>ADD CONTACT</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                <Text style={styles.sectionTitle}>Saved Contacts</Text>
                <FlatList
                    data={contacts}
                    keyExtractor={item => item.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    renderItem={({ item }) => (
                        <View style={styles.contactCard}>
                            <View style={styles.contactAvatar}>
                                <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
                            </View>
                            <View style={styles.contactInfo}>
                                <Text style={styles.cName}>{item.name}</Text>
                                <Text style={styles.cPhone}>{item.phone}</Text>
                            </View>
                            <TouchableOpacity onPress={() => deleteContact(item.id)} style={styles.delBtn}>
                                <Ionicons name="trash-outline" size={20} color="#ef4444" />
                            </TouchableOpacity>
                        </View>
                    )}
                />
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    header: { fontSize: 24, fontWeight: '900', color: '#ffffff', marginBottom: 5, marginTop: 10, letterSpacing: 0.5 },
    sub: { color: '#94a3b8', marginBottom: 25, fontSize: 13, lineHeight: 20 },

    addForm: {
        backgroundColor: 'rgba(255,255,255,0.03)',
        padding: 20,
        borderRadius: 20,
        marginBottom: 30,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)'
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: 12,
        marginBottom: 15,
        paddingHorizontal: 15,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    inputIcon: { marginRight: 10 },
    input: { flex: 1, color: '#ffffff', height: 50, fontSize: 15 },

    addBtn: { flexDirection: 'row', padding: 15, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    addBtnText: { color: 'white', fontWeight: 'bold', fontSize: 14, letterSpacing: 1 },

    sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', marginBottom: 15, letterSpacing: 1 },

    contactCard: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.03)',
        padding: 15, borderRadius: 16, marginBottom: 12,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)'
    },
    contactAvatar: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(59, 130, 246, 0.2)',
        justifyContent: 'center', alignItems: 'center', marginRight: 15
    },
    avatarText: { color: '#3b82f6', fontWeight: 'bold', fontSize: 16 },
    contactInfo: { flex: 1 },
    cName: { fontWeight: 'bold', fontSize: 16, color: '#e2e8f0', marginBottom: 2 },
    cPhone: { color: '#94a3b8', fontSize: 13 },
    delBtn: { padding: 8, backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: 50 }
});
