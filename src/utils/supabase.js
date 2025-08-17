import { createClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from '../config/supabase';

export const supabase = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);

// Функции для работы с пользователями
export const userService = {
  // Получить всех пользователей
  async getUsers() {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Создать нового пользователя
  async createUser(userData) {
    const { data, error } = await supabase
      .from('users')
      .insert([userData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Найти пользователя по логину
  async getUserByLogin(login) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('login', login)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  // Проверить логин и пароль
  async authenticateUser(login, password) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('login', login)
      .eq('password', password)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }
};

// Функции для работы с измерениями веса
export const weightService = {
  // Получить все измерения
  async getWeightData() {
    const { data, error } = await supabase
      .from('weight_measurements')
      .select('*')
      .order('date', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Добавить новое измерение
  async addWeightMeasurement(measurementData) {
    const { data, error } = await supabase
      .from('weight_measurements')
      .insert([measurementData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Получить измерения пользователя
  async getUserMeasurements(userId) {
    const { data, error } = await supabase
      .from('weight_measurements')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Проверить, есть ли уже измерение на эту дату
  async checkExistingMeasurement(userId, date) {
    const { data, error } = await supabase
      .from('weight_measurements')
      .select('id')
      .eq('user_id', userId)
      .eq('date', date)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  // Обновить статус измерения
  async updateMeasurementStatus(id, status) {
    const { data, error } = await supabase
      .from('weight_measurements')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
};

// Функции для работы с ожидающими подтверждения
export const pendingService = {
  // Получить все ожидающие подтверждения
  async getPendingWeights() {
    const { data, error } = await supabase
      .from('weight_measurements')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Добавить ожидающее подтверждения измерение
  async addPendingWeight(pendingData) {
    const { data, error } = await supabase
      .from('weight_measurements')
      .insert([{ ...pendingData, status: 'pending' }])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
};
