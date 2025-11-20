import React, { useState } from 'react';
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
  Keyboard,
  TouchableWithoutFeedback,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../navigation/AuthNavigator';

import CountryPicker, {
  Country,
  CountryCode,
} from 'react-native-country-picker-modal';

export const LoginScreen: React.FC = () => {
  const { checkPhoneExists, authState } = useAuth();
  const navigation = useNavigation<StackNavigationProp<AuthStackParamList>>();
  const [phone, setPhone] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  // mặc định VN
  const [countryCode, setCountryCode] = useState<CountryCode>('VN');
  const [callingCode, setCallingCode] = useState<string>('84');
  const [isPickerVisible, setIsPickerVisible] = useState(false);

  const validatePhoneNumber = (phone: string): boolean => {
    const phoneRegex = /^[0-9]{6,15}$/;
    return phoneRegex.test(phone);
  };

  const handleSubmit = async () => {
    if (!phone.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập số điện thoại');
      return;
    }

    if (!validatePhoneNumber(phone)) {
      Alert.alert('Lỗi', 'Số điện thoại không hợp lệ');
      return;
    }

    // For testing with the provided JSON data, we'll use the phone as-is
    // In production, you might want to format it with country code
    const phoneToCheck = callingCode === '84' && phone.startsWith('0') ? phone : phone;
    console.log('Submitting phone for validation:', phoneToCheck);

    setIsValidating(true);
    try {
      const phoneExists = await checkPhoneExists(phoneToCheck);
      console.log('Phone exists result:', phoneExists);
      if (phoneExists) {
        navigation.navigate('OTP', { phone: phoneToCheck });
      } else {
        Alert.alert('Lỗi', 'Số điện thoại không đúng hoặc có gì đó sai sót. Vui lòng kiểm tra lại');
      }
    } catch (error) {
      console.error('Phone check error:', error);
      Alert.alert(
        'Lỗi',
        'Không thể kiểm tra số điện thoại. Vui lòng thử lại.',
      );
    } finally {
      setIsValidating(false);
    }
  };

  const handleSelectCountry = (country: Country) => {
    setCountryCode(country.cca2);
    if (country.callingCode && country.callingCode.length > 0) {
      setCallingCode(country.callingCode[0]);
    }
    setIsPickerVisible(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.inner}>
                  {/* phần nền trên */}
                <View style={styles.topArea}>
                   {/* Nút lá cờ góc phải */}
  <TouchableOpacity
    style={styles.flagButton}
    onPress={() => setIsPickerVisible(true)}
  >
    <Text style={styles.flagArrow}>▾</Text> 
     <Image source={require('../../image/vn.png')} style={styles.flagIcon} />
  </TouchableOpacity>
        <View style={styles.logoWrapper}>
          {/* Fake icon — bạn có thể thay bằng Image sau */}
          <Image source={require('../../image/logo.png')} style={styles.logoIcon} />


          <Text style={styles.logoText}>Tanca</Text>
        </View>
      </View>


            {/* card trắng dưới */}
            <View style={styles.card}>
              <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
              >
                <View style={styles.header}>
                  <Text style={styles.title}>Đăng nhập</Text>
                  <Text style={styles.subtitle}>
                    Xin chào, rất vui khi bạn đã quay lại
                  </Text>
                </View>

                <View style={styles.form}>
                  {/* <Text style={styles.label}>Số điện thoại</Text> */}

                  {/* hàng +84 | input */}
                  <View style={styles.phoneRow}>
                    <TouchableOpacity
                      style={styles.countryButton}
                      onPress={() => setIsPickerVisible(true)}
                    >
                      <Text style={styles.countryText}>+{callingCode}</Text>
                      <Text style={styles.countryArrow}>▾</Text>
                    </TouchableOpacity>

                    <TextInput
                      style={styles.phoneInput}
                      value={phone}
                      onChangeText={setPhone}
                      placeholder="Nhập số điện thoại"
                      keyboardType="phone-pad"
                      maxLength={15}
                      autoCorrect={false}
                      autoComplete="tel"
                    />
                  </View>

                  {/* modal chọn mã – KHÔNG render cờ trên màn hình chính */}
                  {isPickerVisible && (
                    <CountryPicker
                      countryCode={countryCode}
                      withFilter
                      withCallingCode
                      withFlag         // không hiển thị cờ trong list
                      withEmoji={false}
                      withModal
                      visible
                      withFlagButton   // không có nút cờ
                      onSelect={handleSelectCountry}
                      onClose={() => setIsPickerVisible(false)}
                    />
                  )}

                  <TouchableOpacity
                    style={[
                      styles.button,
                      (isValidating || authState.isLoading) && styles.buttonDisabled,
                    ]}
                    onPress={handleSubmit}
                    disabled={isValidating || authState.isLoading}
                  >
                    <Text style={styles.buttonText}>
                      {isValidating || authState.isLoading
                        ? 'Đang kiểm tra...'
                        : 'Đăng nhập'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.azureButton}>
                    <Text style={styles.azureText}>
                      Đăng nhập với{' '}
                      <Text style={styles.azureTextBold}>Azure AD</Text>
                    </Text>
                  </TouchableOpacity>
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
    backgroundColor: '#E8F7F5',
  },
  inner: {
    flex: 1,
  },
  topArea: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1E293B',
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
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#7C3AED',
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginBottom: 24,
  },
  countryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 4,
  },
  countryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  countryArrow: {
    fontSize: 28,
    color: '#6B7280',
    marginLeft: 4,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
    paddingHorizontal: 8,
    color: '#111827',
  },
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
  azureButton: {
    marginTop: 8,
    alignItems: 'center',
  },
  azureText: {
    fontSize: 14,
    color: '#6B7280',
  },
  azureTextBold: {
    color: '#2563EB',
    fontWeight: '600',
  },
  logoWrapper: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8, // khoảng cách icon <-> chữ
},

logoIcon: {
  width: 48,
  height: 48,
  borderRadius: 14,
  backgroundColor: '#00C853',   // màu xanh lá (tạm)
  justifyContent: 'center',
  alignItems: 'center',
},

logoText: {
  fontSize: 32,
  fontWeight: '700',
  color: '#1E293B',  // màu đậm đẹp giống thiết kế
},
flagButton: {
  position: 'absolute',
  top: 16,
  right: 16,
  zIndex: 10,

  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',

  // backgroundColor: '#FFFFFF',
  paddingHorizontal: 10,
  paddingVertical: 6,
  borderRadius: 999,

  // shadowColor: '#000',
  // shadowOpacity: 0.1,
  // shadowRadius: 4,
  // shadowOffset: { width: 0, height: 2 },
  // elevation: 4,
},
flagIcon: {
  width: 20,
  height: 20,
  borderRadius: 10,
},
flagArrow: {
  marginLeft: 4,
  marginRight: 6,
  fontSize: 24,
  color: '#555', // hoặc '#000' nếu muốn đậm hơn
  fontWeight: '600',
},

});
