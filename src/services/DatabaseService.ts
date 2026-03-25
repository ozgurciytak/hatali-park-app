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
};
