import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Send, CheckCircle2, XCircle } from 'lucide-react-native';
import { Colors, Spacing, Typography } from '../theme';
import { DatabaseService, Complaint, ComplaintMessage } from '../services/DatabaseService';
import { supabase } from '../services/supabaseClient';
import Toast from 'react-native-toast-message';

export const ComplaintDetailScreen = ({ route, navigation }: any) => {
  const { complaint: initialComplaint } = route.params;
  const [complaint, setComplaint] = useState<Complaint>(initialComplaint);
  const [messages, setMessages] = useState<ComplaintMessage[]>([]);
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    fetchData();
    const subscription = supabase
      .channel(`complaint_${complaint.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'complaint_messages', filter: `complaint_id=eq.${complaint.id}` },
        () => fetchMessages()
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'complaints', filter: `id=eq.${complaint.id}` },
        (payload) => setComplaint(payload.new as Complaint)
      )
      .subscribe();

    return () => { supabase.removeChannel(subscription); };
  }, [complaint.id]);

  const fetchData = async () => {
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    setUser(currentUser);
    setIsAdmin(currentUser?.user_metadata?.role === 'admin');
    await fetchMessages();
    setLoading(false);
  };

  const fetchMessages = async () => {
    const { data } = await DatabaseService.getComplaintMessages(complaint.id!);
    if (data) setMessages(data as ComplaintMessage[]);
  };

  const handleSend = async () => {
    if (!reply.trim()) return;
    if (complaint.status === 'closed') {
      Toast.show({ type: 'error', text1: 'Sıra Kapalı', text2: 'Bu talep sonlandırılmıştır.' });
      return;
    }

    const { error } = await DatabaseService.replyToComplaint({
      complaint_id: complaint.id!,
      sender_id: user.id,
      sender_name: user.user_metadata.full_name,
      message: reply.trim()
    });

    if (error) {
      Toast.show({ type: 'error', text1: 'Hata', text2: error.message });
    } else {
      setReply('');
      fetchMessages();
      setTimeout(() => flatListRef.current?.scrollToEnd(), 200);
    }
  };

  const handleClose = async () => {
    const { error } = await DatabaseService.closeComplaint(complaint.id!);
    if (error) {
      Toast.show({ type: 'error', text1: 'Hata', text2: error.message });
    } else {
      Toast.show({ type: 'success', text1: 'Başarılı', text2: 'Talep sonlandırıldı.' });
    }
  };

  const renderMessage = ({ item }: { item: ComplaintMessage }) => {
    const isMe = item.sender_id === user?.id;
    return (
      <View style={[styles.messageBubble, isMe ? styles.myMessage : styles.theirMessage]}>
        <Text style={styles.sender}>{isMe ? 'Siz' : item.sender_name}</Text>
        <Text style={[styles.messageText, isMe && { color: Colors.white }]}>{item.message}</Text>
        <Text style={styles.messageTime}>{new Date(item.created_at!).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</Text>
      </View>
    );
  };

  if (loading) return <ActivityIndicator color={Colors.primary} style={{ marginTop: 20 }} />;

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
      style={styles.container}
    >
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.subject}>{complaint.subject}</Text>
          <Text style={[styles.status, { color: complaint.status === 'open' ? Colors.success : Colors.error }]}>
            {complaint.status === 'open' ? '• Aktif' : '• Sonlandırıldı'}
          </Text>
        </View>
        {isAdmin && complaint.status === 'open' && (
          <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
            <XCircle size={20} color={Colors.error} />
            <Text style={styles.closeBtnText}>Kapat</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id!}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
        ListHeaderComponent={
          <View style={styles.initialMessage}>
            <Text style={styles.initialText}>{complaint.message}</Text>
            <Text style={styles.initialTime}>{new Date(complaint.created_at!).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</Text>
          </View>
        }
      />

      {complaint.status === 'open' ? (
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Mesaj yazın..."
            value={reply}
            onChangeText={setReply}
            multiline
          />
          <TouchableOpacity style={styles.sendIcon} onPress={handleSend}>
            <Send color={Colors.primary} size={24} />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.closedBar}>
          <CheckCircle2 color={Colors.success} size={20} />
          <Text style={styles.closedText}>Bu talep başarıyla sonuçlandırılmıştır.</Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { padding: Spacing.m, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerInfo: { flex: 1 },
  subject: { ...Typography.h3, fontSize: 16 },
  status: { fontSize: 12, fontWeight: 'bold', marginTop: 2 },
  closeBtn: { flexDirection: 'row', alignItems: 'center', padding: 6, borderRadius: 8, backgroundColor: Colors.error + '10' },
  closeBtnText: { color: Colors.error, fontWeight: 'bold', marginLeft: 4, fontSize: 12 },
  messageList: { padding: Spacing.m },
  messageBubble: { maxWidth: '80%', padding: 12, borderRadius: 16, marginBottom: Spacing.m, elevation: 1 },
  myMessage: { alignSelf: 'flex-end', backgroundColor: Colors.primary, borderBottomRightRadius: 2 },
  theirMessage: { alignSelf: 'flex-start', backgroundColor: Colors.white, borderBottomLeftRadius: 2 },
  sender: { fontSize: 10, fontWeight: 'bold', color: 'rgba(0,0,0,0.5)', marginBottom: 2 },
  messageText: { ...Typography.body, fontSize: 15 },
  messageTime: { fontSize: 9, opacity: 0.6, alignSelf: 'flex-end', marginTop: 4 },
  initialMessage: { padding: 16, backgroundColor: Colors.surface, borderRadius: 12, marginBottom: Spacing.xl, borderLeftWidth: 4, borderLeftColor: Colors.primary },
  initialText: { ...Typography.body, color: Colors.text },
  initialTime: { fontSize: 10, alignSelf: 'flex-end', marginTop: 4, opacity: 0.5 },
  inputBar: { flexDirection: 'row', alignItems: 'center', padding: Spacing.m, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border },
  input: { flex: 1, backgroundColor: Colors.background, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, maxHeight: 100, ...Typography.body },
  sendIcon: { marginLeft: 12, padding: 4 },
  closedBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border },
  closedText: { marginLeft: 8, color: Colors.success, fontWeight: 'bold' },
});
