import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';

interface WorkHomeScreenProps {
  onCheckIn?: () => void;
  onMenuPress?: (key: string) => void;
  onReportIssue?: () => void;
}

const MOCK_DATES = [
  { label: 'T2', day: '14', isToday: false },
  { label: 'T3', day: '15', isToday: false },
  { label: 'T4', day: '16', isToday: false },
  { label: 'T5', day: '17', isToday: true },
  { label: 'T6', day: '18', isToday: false },
  { label: 'T7', day: '19', isToday: false },
  { label: 'CN', day: '20', isToday: false },
];

export const WorkScreen: React.FC<WorkHomeScreenProps> = ({
  onCheckIn,
  onMenuPress,
  onReportIssue,
}) => {
    const { authState, resetJustLoggedIn, signOut } = useAuth();
    const [showWelcomeModal, setShowWelcomeModal] = React.useState(false);
    
    // Debug log để kiểm tra state
    useEffect(() => {
      console.log('showWelcomeModal:', showWelcomeModal, 'justLoggedIn:', authState.justLoggedIn);
    }, [showWelcomeModal, authState.justLoggedIn]);
    
    // Chỉ hiển thị modal khi người dùng vừa đăng nhập thành công
    useEffect(() => {
      if (authState.justLoggedIn) {
        const timer = setTimeout(() => {
          setShowWelcomeModal(true);
        }, 500);
        return () => clearTimeout(timer);
      }
    }, [authState.justLoggedIn]);
  
  const handleMenuPress = (key: string) => {
    if (onMenuPress) onMenuPress(key);
  };

  return (
    <>
      <SafeAreaView style={styles.container}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* HEADER PROFILE */}
          <View style={styles.headerRow}>
            <View style={styles.profileLeft}>
              <Image
                source={require('../../image/logo.png')} // đổi path ảnh avatar ở đây
                style={styles.avatar}
              />
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>
                  {authState.userData?.phone || 'Người dùng'}
                </Text>
                <Text style={styles.profileRole}>Area Sales Manager</Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.headerIconButton}>
                <Text style={styles.headerIcon}>🔔</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerIconButton} onPress={signOut}>
                <Text style={styles.headerIcon}>🚪</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* LỊCH LÀM VIỆC */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Lịch làm việc</Text>
              <View style={styles.sectionHeaderRight}>
                <TouchableOpacity>
                  <Text style={styles.arrowText}>›</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* DATES ROW */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dateRow}
            >
              {MOCK_DATES.map((d, index) => (
                <View
                  key={index}
                  style={[
                    styles.dateItem,
                    d.isToday && styles.dateItemActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.dateLabel,
                      d.isToday && styles.dateLabelActive,
                    ]}
                  >
                    {d.label}
                  </Text>
                  <Text
                    style={[
                      styles.dateDay,
                      d.isToday && styles.dateDayActive,
                    ]}
                  >
                    {d.day}
                  </Text>
                  {d.isToday && <View style={styles.dateDot} />}
                </View>
              ))}
            </ScrollView>

            {/* CARD VÀO CA */}
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.checkInCard}
              onPress={onCheckIn}
            >
              <View style={styles.checkInLeft}>
                <Text style={styles.checkInLabel}>Vào ca</Text>
                <View style={styles.timeRow}>
                  <Text style={styles.checkInTime}>11:00 AM</Text>
                  <Text style={styles.checkInShift}>
                   ( Ca chiều 12:00 - 15:30 )
                  </Text>
                </View>
              </View>
              <View style={styles.checkInRight}>
                <View style={styles.fingerprintCircle}>
                  {/* <Text style={styles.fingerprintIcon}>fingerprint</Text> */}
                <Image
                source={require('../../image/fingerprint.png')} // đổi path ảnh avatar ở đây
                style={styles.fingerprint}
              />
                </View>
              </View>
            </TouchableOpacity>
          </View>

          {/* THƯ MỤC */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Thư mục</Text>

            <View style={styles.menuGrid}>
              {/* Yêu cầu */}
              <TouchableOpacity
                style={styles.menuCard}
                activeOpacity={0.9}
                onPress={() => handleMenuPress('request')}
              >
                <View style={styles.menuIconWrapperYellow}>
                  <Text style={styles.menuIcon}>📌</Text>
                </View>
                <Text style={styles.menuTitle}>Yêu cầu</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>20</Text>
                </View>
              </TouchableOpacity>

              {/* Chấm công */}
              <TouchableOpacity
                style={styles.menuCard}
                activeOpacity={0.9}
                onPress={() => handleMenuPress('attendance')}
              >
                <View style={styles.menuIconWrapperBlue}>
                  <Text style={styles.menuIcon}>📝</Text>
                </View>
                <Text style={styles.menuTitle}>Chấm công</Text>
              </TouchableOpacity>

              {/* Ứng lương */}
              <TouchableOpacity
                style={styles.menuCard}
                activeOpacity={0.9}
                onPress={() => handleMenuPress('salary')}
              >
                <View style={styles.menuIconWrapperGreen}>
                  <Text style={styles.menuIcon}>💵</Text>
                </View>
                <Text style={styles.menuTitle}>Ứng lương</Text>
              </TouchableOpacity>

              {/* Đăng ký ca làm */}
              <TouchableOpacity
                style={styles.menuCard}
                activeOpacity={0.9}
                onPress={() => handleMenuPress('register_shift')}
              >
                <View style={styles.menuIconWrapperPurple}>
                  <Text style={styles.menuIcon}>📅</Text>
                </View>
                <Text style={styles.menuTitle}>Đăng ký ca làm</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* chừa chỗ cho tab bar */}
          <View style={{ height: 80 }} />
        </ScrollView>

        {/* NÚT BÁO LỖI */}
        <TouchableOpacity
          style={styles.reportButton}
          onPress={onReportIssue}
          activeOpacity={0.9}
        >
          <View style={styles.reportIconWrapper}>
            <Text style={styles.reportIcon}>!</Text>
          </View>
          <Text style={styles.reportText}>Báo lỗi</Text>
        </TouchableOpacity>
      </SafeAreaView>

      {/* MODAL - Đặt bên ngoài SafeAreaView */}
      {showWelcomeModal && (
        <Modal
          animationType="fade"
          transparent={true}
          visible={showWelcomeModal}
          onRequestClose={() => setShowWelcomeModal(false)}
          statusBarTranslucent={true}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {/* Icon tròn xanh */}
              <View style={styles.modalIconWrapper}>
                <View style={styles.modalIconCircle}>
                  <Text style={styles.modalIconCheck}>✓</Text>
                </View>
              </View>
        
              {/* Text */}
              <View style={styles.modalBody}>
                <Text style={styles.modalTitle}>
                  Chúc mừng bạn đã đăng nhập thành công
                </Text>
                <Text style={styles.modalSubText}>
                  Tanca đưa ra các giải pháp chấm công toàn diện cho doanh nghiệp.
                </Text>
              </View>
        
              {/* Nút */}
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  setShowWelcomeModal(false);
                  resetJustLoggedIn(); // Reset flag after closing modal
                }}
              >
                <Text style={styles.modalButtonText}>Đồng ý</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F7F5',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },

  // HEADER PROFILE
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 10,
    backgroundColor: '#E5E7EB',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 16,
    fontWeight: 'semibold',
    color: '#111827',
  },
  profileRole: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
    fontWeight:"light"
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconButton: {
    padding: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    marginLeft: 8,
  },
  headerIcon: {
    fontSize: 16,
  },

  // SECTION
  section: {
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  sectionHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  arrowText: {
    fontSize: 32,
    color: '#9CA3AF',
    marginLeft: 4,
  },

  // DATES
  dateRow: {
    paddingVertical: 4,
    marginBottom: 12,
  },
  dateItem: {
    width: 52,
    height: 68,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateItemActive: {
    backgroundColor: '#E8F7F5',
    borderWidth: 2,
    borderColor: '#00C853',
  },
  dateLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  dateLabelActive: {
    color: '#00C853',
    fontWeight: '600',
  },
  dateDay: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  dateDayActive: {
    color: '#00C853',
  },
  dateDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#00C853',
    marginTop: 4,
  },

  // CHECK-IN CARD
  checkInCard: {
    borderRadius: 20,
    backgroundColor: '#00C853',
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  checkInLeft: {
    flex: 1,
  },
  checkInLabel: {
    fontSize: 30,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  checkInTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginRight: 14
  },
  checkInShift: {
    fontSize: 12,
    color: '#E5F5FF',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  checkInRight: {
    marginLeft: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fingerprintCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fingerprintIcon: {
    fontSize: 20,
    color: '#00C853',
  },

  // MENU GRID
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    marginHorizontal: -8,
  },
  menuCardInner: {}, // nếu muốn nested, nhưng ở đây dùng thẳng
  menuIconWrapperYellow: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#FFF7E6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  menuIconWrapperBlue: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  menuIconWrapperGreen: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  menuIconWrapperPurple: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  menuIcon: {
    fontSize: 16,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: 'semibold',
    color: '#111827',
  },
  // khung trắng cho card
  menuCard: {
    width: '45%',
    height: 140,
    paddingHorizontal: 16,
    margin: 8,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  badge: {
    position: 'absolute',
    top: 10,
    right: 16,
    backgroundColor: '#22C55E',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '600',
  },

  // REPORT BUTTON
  reportButton: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    alignItems: 'center',
  },
  reportIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFE4E6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  reportIcon: {
    fontSize: 20,
    color: '#EF4444',
    fontWeight: '700',
  },
  reportText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '600',
  },
  fingerprint:{
    height:26,
    width: 26,
    borderRadius: 13,
  },
  modalButton: {
    backgroundColor: '#10b981',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
   modalTitle: {
  fontSize: 24,
  fontWeight: 'semibold',
  color: '#1F2A44', // xanh đậm
  textAlign: 'center',
  marginBottom: 8,
},
  modalBody: {
    alignItems: 'center',
    marginBottom: 20,
  },
  modalText: {
    fontSize: 24,
    color: '#333333',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 24,
    fontWeight:400,
    maxWidth:280
  },
  modalSubText: {
    width: 280,
    fontSize: 16.45,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 20.6,
    letterSpacing: 0.07,
    fontWeight: '400',
    fontStyle: 'normal',
    opacity: 1,
  },
  modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.7)', // nền mờ đậm hơn
  justifyContent: 'center',
  alignItems: 'center',
},

modalContent: {
  width: '80%',
  backgroundColor: '#FFFFFF',
  borderRadius: 18,
  paddingHorizontal: 20,
  paddingVertical: 24,
  borderWidth: 1,
  borderColor: '#C7E4FF', // viền xanh nhạt
  alignItems: 'center',
  shadowColor: '#000',
  shadowOpacity: 0.15,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 6,
},
  modalHeader: {
    marginBottom: 16,
    alignItems: 'center',
  },
  modalIconWrapper: {
  marginBottom: 16,
},

modalIconCircle: {
  width: 64,
  height: 64,
  borderRadius: 32,
  backgroundColor: '#00C853',
  justifyContent: 'center',
  alignItems: 'center',
  borderWidth: 3,
  borderColor: '#E5FFF0', // vòng viền nhạt bên ngoài
},

modalIconCheck: {
  fontSize: 32,
  color: '#FFFFFF',
  fontWeight: '700',
},
});
