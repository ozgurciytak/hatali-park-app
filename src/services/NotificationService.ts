export interface ParkingReport {
  id: string;
  plate: string;
  status: 'pending' | 'notified' | 'sms_sent' | 'forwarded' | 'resolved';
  createdAt: Date;
  photoUrl: string;
}

class NotificationService {
  // SMS gönderim simülasyonu
  async sendSMS(phoneNumber: string, message: string) {
    console.log(`SMS gönderiliyor -> ${phoneNumber}: ${message}`);
    return new Promise((resolve) => setTimeout(resolve, 1000));
  }

  // Trafik Şube raporlama simülasyonu
  async forwardToPolice(report: ParkingReport) {
    console.log(`Trafik Şubeye Bildiriliyor: Plaka ${report.plate}`);
    return new Promise((resolve) => setTimeout(resolve, 1500));
  }

  // Rapor durumunu güncelleme simülasyonu
  async updateReportStatus(reportId: string, status: ParkingReport['status']) {
    console.log(`Rapor ${reportId} durumu güncellendi: ${status}`);
    // Supabase update işlemi burada yapılır
  }
}

export const notificationService = new NotificationService();
