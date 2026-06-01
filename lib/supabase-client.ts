import { supabase } from './supabase';
import { SacredSite } from './types';

export class SupabaseClient {
  /**
   * 获取所有圣地
   */
  async getAllSites(): Promise<SacredSite[]> {
    const { data, error } = await supabase
      .from('sacred_sites')
      .select('*')
      .order('id', { ascending: true });

    if (error) {
      console.error('Supabase error:', error);
      throw new Error(`Failed to fetch sites: ${error.message}`);
    }

    return data || [];
  }

  /**
   * 根据 ID 获取单个圣地
   */
  async getSiteById(id: string): Promise<SacredSite | null> {
    const { data, error } = await supabase
      .from('sacred_sites')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Supabase error:', error);
      return null;
    }

    return data;
  }

  /**
   * 创建新圣地
   */
  async createSite(site: Omit<SacredSite, 'id'>): Promise<SacredSite> {
    const { data, error } = await supabase
      .from('sacred_sites')
      .insert([site])
      .select()
      .single();

    if (error) {
      console.error('Supabase error:', error);
      throw new Error(`Failed to create site: ${error.message}`);
    }

    return data;
  }

  /**
   * 更新圣地
   */
  async updateSite(id: string, updates: Partial<SacredSite>): Promise<SacredSite> {
    const { data, error } = await supabase
      .from('sacred_sites')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Supabase error:', error);
      throw new Error(`Failed to update site: ${error.message}`);
    }

    return data;
  }

  /**
   * 删除圣地
   */
  async deleteSite(id: string): Promise<void> {
    const { error } = await supabase
      .from('sacred_sites')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Supabase error:', error);
      throw new Error(`Failed to delete site: ${error.message}`);
    }
  }
}

export const supabaseClient = new SupabaseClient();
