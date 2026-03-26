import { supabase } from './supabaseClient';

export interface ParkingReport {
  id?: string;
  reporter_id: string;
  plate_number: string;
  photo_url: string;
  status: 'pending' | 'notified' | 'sms_sent' | 'forwarded_to_police' | 'resolved';
  ihlal_nedeni?: string;
  ihlal_konusu?: string;
  owner_phone?: string;
  owner_eta?: number; // Dakika cinsinden tahmini varış süresi
  eta_updated_at?: string; // ETA'nın güncellendiği zaman
  created_at?: string;
}

export interface Ad {
  id?: string;
  title: string;
  description: string;
  image_url: string;
  link?: string;
  active: boolean;
  created_at?: string;
}

export interface GeneralNotification {
  id?: string;
  title: string;
  message: string;
  type: 'bulk' | 'region' | 'plate';
  target_id?: string; // plaka veya user_id
  province?: string;
  district?: string;
  created_at?: string;
}

export interface Complaint {
  id?: string;
  user_id: string;
  user_name?: string;
  subject: string;
  message: string;
  status: 'open' | 'closed';
  created_at?: string;
}

export interface ComplaintMessage {
  id?: string;
  complaint_id: string;
  sender_id: string;
  sender_name?: string;
  message: string;
  created_at?: string;
}

export const DatabaseService = {
  async submitReport(report: ParkingReport) {
    const { data, error } = await supabase
      .from('parking_reports')
      .insert([report])
      .select();
    return { data, error };
  },

  async checkPlateAvailable(plate: string) {
    const { data, error } = await supabase
      .from('parking_reports')
      .select('id')
      .eq('plate_number', plate)
      .in('status', ['pending', 'notified', 'sms_sent'])
      .limit(1);
    
    // Ayrıca kayıtlı araçlar tablosunda başkasına ait mi diye bak (ileride eklenecekse)
    return { available: !(data && data.length > 0), error };
  },

  async registerVehicle(ownerId: string, plate: string) {
    // Burada ileride 'registered_vehicles' tablosuna kayıt atılabilir.
    // Şimdilik sadece raporlama akışındaki kontrol yeterli görülüyor 
    // ancak yapıya uygun olsun diye stub ekliyoruz.
    return { success: true };
  },

  async checkDuplicatePlate(plate: string) {
    const { data, error } = await supabase
      .from('parking_reports')
      .select('id, status, created_at')
      .eq('plate_number', plate)
      .in('status', ['pending', 'notified', 'sms_sent'])
      .order('created_at', { ascending: false })
      .limit(1);
    return { exists: !!(data && data.length > 0), data, error };
  },

  async getMyReports(userId: string) {
    const { data, error } = await supabase
      .from('parking_reports')
      .select('*')
      .eq('reporter_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  async uploadPhoto(uri: string, fileName: string) {
    const formData = new FormData();
    formData.append('file', {
      uri,
      name: fileName,
      type: 'image/jpeg',
    } as any);

    const { data, error } = await supabase.storage
      .from('parking-photos')
      .upload(fileName, formData);
    
    if (data) {
      const { data: urlData } = supabase.storage
        .from('parking-photos')
        .getPublicUrl(fileName);
      return { publicUrl: urlData.publicUrl, error: null };
    }
    
    return { publicUrl: null, error };
  },

  async subscribeToPlateReports(plate: string, onReport: (report: ParkingReport) => void) {
    return supabase
      .channel('parking_reports_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'parking_reports',
          filter: `plate_number=eq."${plate}"`,
        },
        (payload) => {
          onReport(payload.new as ParkingReport);
        }
      )
      .subscribe();
  },

  async updateReportEta(reportId: string, eta: number) {
    console.log(`Güncelleniyor: ${reportId}, ETA: ${eta}`);
    const { data, error } = await supabase
      .from('parking_reports')
      .update({ 
        owner_eta: eta, 
        status: 'notified',
        eta_updated_at: new Date().toISOString()
      })
      .eq('id', reportId)
      .select();
    
    if (error) console.error('Supabase Update Hatası:', error);
    return { data, error };
  },

  async getReportsByPlate(plate: string) {
    const { data, error } = await supabase
      .from('parking_reports')
      .select('*')
      .eq('plate_number', plate)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Admin Methods
  async getAllUsers() {
    // Supabase auth.users listesi sadece admin key ile çekilebilir.
    // Bu yüzden 'profiles' tablosunu kullanıyoruz.
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    return { data, error };
  },

  async getUsersByRegion(province?: string, district?: string, neighborhood?: string) {
    let query = supabase.from('profiles').select('*');
    if (province) query = query.eq('province', province);
    if (district) query = query.eq('district', district);
    if (neighborhood) query = query.eq('neighborhood', neighborhood);
    
    const { data, error } = await query.order('created_at', { ascending: false });
    return { data, error };
  },

  async getProfileByPlate(plate: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('plate', plate)
      .single();
    return { data, error };
  },

  // Ad Methods
  async getAds() {
    const { data, error } = await supabase
      .from('ads')
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  async uploadAdImage(uri: string, fileName: string) {
    const formData = new FormData();
    formData.append('file', {
      uri,
      name: fileName,
      type: 'image/jpeg',
    } as any);

    const { data, error } = await supabase.storage
      .from('ads')
      .upload(fileName, formData);
    
    if (data) {
      const { data: urlData } = supabase.storage
        .from('ads')
        .getPublicUrl(fileName);
      return { publicUrl: urlData.publicUrl, error: null };
    }
    
    return { publicUrl: null, error };
  },

  async saveAd(ad: Ad) {
    const { data, error } = await supabase
      .from('ads')
      .upsert([ad])
      .select();
    return { data, error };
  },

  // Notification Methods
  async sendGeneralNotification(notif: GeneralNotification) {
    const { data, error } = await supabase
      .from('general_notifications')
      .insert([notif])
      .select();
    return { data, error };
  },

  async subscribeToGeneralNotifications(onNotify: (notif: GeneralNotification) => void) {
    return supabase
      .channel('general_notifications_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'general_notifications',
        },
        (payload) => {
          onNotify(payload.new as GeneralNotification);
        }
      )
      .subscribe();
  },

  async updateProfile(userId: string, updates: any) {
    const { data: authData, error: authError } = await supabase.auth.updateUser({
      data: updates
    });

    if (authError) return { error: authError };

    const { error: profileError } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId);

    return { error: profileError };
  },

  async promoteToAdmin(userId: string) {
    const { error } = await supabase
      .from('profiles')
      .update({ is_admin: true })
      .eq('id', userId);
    return { error };
  },

  // Complaint Methods
  async createComplaint(complaint: Complaint) {
    const { data, error } = await supabase
      .from('complaints')
      .insert([complaint])
      .select();
    return { data, error };
  },

  async getAllComplaints() {
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .order('created_at', { ascending: false });
    return { data, error };
  },

  async getMyComplaints(userId: string) {
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  async getComplaintMessages(complaintId: string) {
    const { data, error } = await supabase
      .from('complaint_messages')
      .select('*')
      .eq('complaint_id', complaintId)
      .order('created_at', { ascending: true });
    return { data, error };
  },

  async replyToComplaint(message: ComplaintMessage) {
    const { data, error } = await supabase
      .from('complaint_messages')
      .insert([message])
      .select();
    return { data, error };
  },

  async closeComplaint(complaintId: string) {
    const { error } = await supabase
      .from('complaints')
      .update({ status: 'closed' })
      .eq('id', complaintId);
    return { error };
  },

  // Banning Methods
  async banUser(userId: string) {
    const { error } = await supabase
      .from('profiles')
      .update({ is_banned: true })
      .eq('id', userId);
    return { error };
  },

  async unbanUser(userId: string) {
    const { error } = await supabase
      .from('profiles')
      .update({ is_banned: false })
      .eq('id', userId);
    return { error };
  },

  async checkBannedInfo(email: string, phone: string, tcNo: string) {
    // Profil tablosunda bu değerli olan ve engellenmiş biri var mı?
    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .match({ is_banned: true })
      .or(`email.eq.${email},phone_number.eq.${phone},tc_no.eq.${tcNo}`)
      .limit(1);
    
    return { isBanned: !!(data && data.length > 0), error };
  },
};
