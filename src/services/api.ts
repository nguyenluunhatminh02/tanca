import { UserData } from '../types';
import { BIN_ID, X_MASTER_KEY, BASE_URL } from '@env';

// Thêm dòng này để kiểm tra
console.log('BIN_ID hiện tại:', BIN_ID);

export class ApiService {
  private static instance: ApiService;

  static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `${BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      'X-Master-Key': X_MASTER_KEY,
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async getAllUsers(): Promise<UserData[]> {
    try {
      console.log('Fetching users from BIN_ID:', BIN_ID);
      // Try the latest endpoint format
      let response;
      try {
        response = await this.makeRequest(`/b/${BIN_ID}/latest`);
      } catch (latestError) {
        console.log('Latest endpoint failed, trying regular endpoint:', latestError);
        response = await this.makeRequest(`/b/${BIN_ID}`);
      }
      console.log('API response:', response);
      const users = response.record || [];
      console.log('Users found:', users);
      return users;
    } catch (error) {
      console.error('Failed to fetch users:', error);
      throw error;
    }
  }

  async getUserByPhone(phone: string): Promise<UserData | null> {
    try {
      const users = await this.getAllUsers();
      console.log('Looking for phone:', phone, 'in users:', users);
      const foundUser = users.find(user => user.phone === phone) || null;
      console.log('Found user:', foundUser);
      return foundUser;
    } catch (error) {
      console.error('Failed to get user by phone:', error);
      throw error;
    }
  }

  async checkPhoneExists(phone: string): Promise<boolean> {
    try {
      const user = await this.getUserByPhone(phone);
      return user !== null;
    } catch (error) {
      console.error('Failed to check phone exists:', error);
      throw error;
    }
  }

  async validateOTP(phone: string, otp: string): Promise<UserData | null> {
    try {
      const user = await this.getUserByPhone(phone);
      if (user && user.otp === otp) {
        return user;
      }
      return null;
    } catch (error) {
      console.error('Failed to validate OTP:', error);
      throw error;
    }
  }
}

export const apiService = ApiService.getInstance();