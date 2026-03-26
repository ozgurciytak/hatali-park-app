import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, ActivityIndicator } from 'react-native';
import { MessageSquare, Plus, ChevronRight, X, User } from 'lucide-react-native';
import { Colors, Spacing, Typography } from '../theme';
import { DatabaseService, Complaint } from '../services/DatabaseService';
import { supabase } from '../services/supabaseClient';
import { Button } from '../components/Button';
import Toast from 'react-native-toast-message';

export const ComplaintsScreen = ({ navigation }: any) => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Create Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    setUser(currentUser);
    
    const adminStatus = currentUser?.user_metadata?.role === 'admin';
    setIsAdmin(adminStatus);

    const { data } = adminStatus 
      ? await DatabaseService.getAllComplaints()
      : await DatabaseService.getMyComplaints(currentUser!.id);
    
    if (data) setComplaints(data as Complaint[]);
    setLoading(false);
  };

  const handleCreate = async () => {
    if (!subject || !message) {
      Toast.show({ type: 'error', text1: 'Hata', text2: 'Lütfen tüm alanları doldurun.' });
      return;
    }

    const { error } = await DatabaseService.createComplaint({
      user_id: user.id,
      user_name: user.user_metadata.full_name,
      subject,
      message,
      status: 'open'
    });

    if (error) {
      Toast.show({ type: 'error', text1: 'Hata', text2: error.message });
    } else {
      Toast.show({ type: 'success', text1: 'Başarılı', text2: 'Şikayetiniz oluşturuldu.' });
      setModalVisible(false);
      setSubject('');
      setMessage('');
      fetchData();
    }
  };

  const renderItem = ({ item }: { item: Complaint }) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => navigation.navigate('ComplaintDetail', { complaint: item })}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'open' ? Colors.success : Colors.textSecondary }]}>
          <Text style={styles.statusText}>{item.status === 'open' ? 'Açık' : 'Kapalı'}</Text>
        </View>
        <Text style={styles.date}>{new Date(item.created_at!).toLocaleDateString('tr-TR')}</Text>
      </View>
      <Text style={styles.subject}>{item.subject}</Text>
      {isAdmin && <Text style={styles.userName}><User size={12} /> {item.user_name}</Text>}
      <Text style={styles.messagePreview} numberOfLines={1}>{item.message}</Text>
      <ChevronRight size={20} color={Colors.border} style={styles.chevron} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={complaints}
          keyExtractor={(item) => item.id!}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MessageSquare size={48} color={Colors.border} />
              <Text style={styles.emptyText}>Henüz bir şikayet bulunmuyor.</Text>
            </View>
          }
        />
      )}

      {!isAdmin && (
        <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
          <Plus color={Colors.white} size={28} />
        </TouchableOpacity>
      )}

      <Modal visible={modalVisible} animationType="slide">
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Yeni Şikayet / Destek</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <X size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>
          
          <TextInput
            style={styles.input}
            placeholder="Konu"
            value={subject}
            onChangeText={setSubject}
          />
          <TextInput
            style={[styles.input, { height: 150, textAlignVertical: 'top' }]}
            placeholder="Mesajınız..."
            value={message}
            onChangeText={setMessage}
            multiline
          />

          <Button title="Gönder" onPress={handleCreate} style={{ marginTop: Spacing.m }} />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.l },
  card: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.l, marginBottom: Spacing.m, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.s },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  statusText: { color: Colors.white, fontSize: 10, fontWeight: 'bold' },
  date: { fontSize: 12, color: Colors.textSecondary },
  subject: { ...Typography.h3, marginBottom: 4 },
  userName: { fontSize: 12, color: Colors.primary, marginBottom: 4 },
  messagePreview: { ...Typography.body, color: Colors.textSecondary, fontSize: 14 },
  chevron: { position: 'absolute', right: Spacing.l, top: '50%' },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 4 },
  empty: { alignItems: 'center', marginTop: 100 },
  emptyText: { marginTop: Spacing.m, color: Colors.textSecondary },
  modal: { flex: 1, padding: Spacing.xl, backgroundColor: Colors.background },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xl },
  modalTitle: { ...Typography.h2 },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: 12, padding: Spacing.m, marginBottom: Spacing.m, backgroundColor: Colors.white, ...Typography.body },
});
