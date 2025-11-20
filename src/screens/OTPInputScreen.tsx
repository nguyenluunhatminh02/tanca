import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  TouchableWithoutFeedback,
  Keyboard,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { AuthStackParamList } from '../navigation/AuthNavigator';
import { useAuth } from '../hooks/useAuth';
import { StackNavigationProp } from '@react-navigation/stack';

export const OTPInputScreen: React.FC = () => {
  const route = useRoute<RouteProp<AuthStackParamList, 'OTP'>>();
  const { phone } = route.params;
  const { signIn, authState } = useAuth();
  const navigation = useNavigation<StackNavigationProp<AuthStackParamList>>();
  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(36);
  const [resendEnabled, setResendEnabled] = useState(false);
  const [isError, setIsError] = useState(false);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const hiddenInputRef = useRef<TextInput | null>(null);

  useEffect(() => {
    hiddenInputRef.current?.focus();

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setResendEnabled(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleOTPChange = (value: string) => {
    // chỉ lấy số, giới hạn 5 ký tự
    const digitsOnly = value.replace(/\D/g, '').slice(0, 5);
    setOtp(digitsOnly);
    if (isError) setIsError(false);

    if (digitsOnly.length === 5) {
      handleVerify(digitsOnly);
    }
  };

  const triggerShakeAnimation = () => {
    setIsError(true);

    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 100, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 100, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 100, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
    ]).start();
  };

  const handleVerify = async (otpString?: string) => {
    const otpToVerify = otpString || otp;

    if (otpToVerify.length !== 5) {
      Alert.alert('Lỗi', 'Vui lòng nhập đủ 5 số OTP');
      return;
    }

    setIsVerifying(true);
    try {
      const success = await signIn(phone, otpToVerify);
      if (!success) {
        triggerShakeAnimation();
        setOtp('');
        hiddenInputRef.current?.focus();
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      triggerShakeAnimation();
      Alert.alert('Lỗi', 'Không thể xác thực OTP. Vui lòng nhập lại.');
      setOtp('');
      hiddenInputRef.current?.focus();
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendOTP = () => {
    if (!resendEnabled) return;

    Alert.alert('Thông báo', 'OTP đã được gửi lại đến số điện thoại của bạn');
    setTimeLeft(36);
    setResendEnabled(false);

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setResendEnabled(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.inner}>
            {/* nút X góc trái */}
            <View style={styles.topBar}>
  {/* nút X */}
  <TouchableOpacity onPress={() => navigation.goBack()} style={styles.topIconButton}>
    <Text style={styles.closeIcon}>✕</Text>
  </TouchableOpacity>

  {/* cờ */}
  <TouchableOpacity onPress={() => {}} style={styles.flagContainer}>
    <Text style={styles.flagArrow}>▾</Text>
    <Image
      source={require('../../image/vn.png')}
      style={styles.flagIcon}
    />
  </TouchableOpacity>
</View>


            {/* phần nền trên */}
            <View style={styles.topSpacer} />

            {/* card trắng */}
            <View style={styles.card}>
              <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
              >
                <View style={styles.header}>
                  <Text style={styles.title}>Xác minh OTP</Text>
                  <Text style={styles.subtitle}>
                    Nhập mã OTP gửi đến{' '}
                    <Text style={styles.phoneText}>{phone}</Text>
                  </Text>
                </View>

                <View style={styles.form}>
                  {/* cụm ô OTP */}
                  <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => hiddenInputRef.current?.focus()}
                  >
                    <Animated.View
                      style={[
                        styles.otpContainer,
                        { transform: [{ translateX: shakeAnim }] },
                      ]}
                    >
                      {Array.from({ length: 5 }).map((_, index) => {
                        const digit = otp[index] || '';

                        // ô đang "active": vị trí bằng độ dài otp
                        const isActive =
                          otp.length === index ||
                          (otp.length === 5 && index === 4);

                        return (
                          <View
                            key={index}
                            style={[
                              styles.otpInput,
                              index !== 4 && styles.otpInputSpacing,
                              isActive && !isError && styles.otpInputActive,
                              isError && styles.otpInputError,
                            ]}
                          >
                            <Text style={styles.otpChar}>{digit}</Text>
                          </View>
                        );
                      })}

                      {/* input ẩn */}
                      <TextInput
                        ref={hiddenInputRef}
                        value={otp}
                        onChangeText={handleOTPChange}
                        keyboardType="number-pad"
                        maxLength={5}
                        style={styles.hiddenInput}
                        autoFocus
                      />
                    </Animated.View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.button,
                      (isVerifying || authState.isLoading) && styles.buttonDisabled,
                    ]}
                    onPress={() => handleVerify()}
                    disabled={isVerifying || authState.isLoading}
                  >
                    <Text style={styles.buttonText}>
                      {isVerifying || authState.isLoading ? 'Đang xác thực...' : 'Đồng ý'}
                    </Text>
                  </TouchableOpacity>

                  <View style={styles.resendContainer}>
                    {resendEnabled ? (
                      <TouchableOpacity onPress={handleResendOTP}>
                        <Text
                          style={[styles.resendText, styles.resendTextActive]}
                        >
                          Gửi lại
                        </Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={styles.resendText}>
                        Gửi lại sau{' '}
                        <Text style={styles.resendTime}>({timeLeft}s)</Text>
                      </Text>
                    )}
                  </View>
                </View>
              </ScrollView>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F7F5', // nền xanh nhạt
  },
  inner: {
    flex: 1,
  },
  topSpacer: {
    flex: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -4 },
    elevation: 8,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  header: {
    marginBottom: 24,
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  phoneText: {
    color: '#111827',
    fontWeight: '600',
  },
  form: {
    width: '100%',
  },

  // ===== OTP INPUT =====
  otpContainer: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  otpInput: {
    width: 54,
    height: 54,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',

    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  otpInputSpacing: {
    marginRight: 18,
  },
  otpInputActive: {
    borderColor: '#00C853',
    backgroundColor: '#E8F7F5',
    shadowColor: '#00C853',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  otpInputError: {
    borderColor: '#EF4444',
    backgroundColor: '#FEE2E2',
  },
  otpChar: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },

  // ===== BUTTON =====
  button: {
    backgroundColor: '#00C853',
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  buttonDisabled: {
    backgroundColor: '#9E9E9E',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  // ===== RESEND =====
  resendContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  resendText: {
    fontSize: 14,
    color: '#6B7280',
  },
  resendTextActive: {
    color: '#2563EB',
    fontWeight: '600',
  },
  resendTime: {
    color: '#2563EB',
    fontWeight: '600',
  },

  // ===== CLOSE (X) =====
  closeButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 20,
    padding: 8,
  },
  closeIcon: {
    fontSize: 26,
    color: '#111827',
    fontWeight: '700',
  },
  

  // ===== FLAG TOP RIGHT =====
  flagButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  flagIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  flagArrow: {
    marginLeft: 4,
    marginRight:12,
    fontSize: 24,
    color: '#555',
    fontWeight: '600',
  },
  topBar: {
  position: 'absolute',
  top: 16,
  left: 0,
  right: 0,
  zIndex: 30,

  paddingHorizontal: 16,
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
},
topIconButton: {
  padding: 6,
},
flagContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  // backgroundColor: '#FFFFFF',
  paddingHorizontal: 10,
  paddingVertical: 6,
  borderRadius: 999,
},
});
