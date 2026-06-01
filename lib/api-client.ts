import { SacredSite } from '@/lib/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'API request failed');
      }

      return await response.json();
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  // 获取所有圣地
  async getAllSites(): Promise<{ success: boolean; count: number; data: SacredSite[] }> {
    return this.request('/sites');
  }

  // 根据ID获取单个圣地
  async getSiteById(id: string): Promise<{ success: boolean; data: SacredSite }> {
    return this.request(`/sites/${id}`);
  }

  // 创建新圣地（管理功能）
  async createSite(siteData: Partial<SacredSite>): Promise<{ success: boolean; data: SacredSite }> {
    return this.request('/sites', {
      method: 'POST',
      body: JSON.stringify(siteData),
    });
  }

  // 更新圣地信息（管理功能）
  async updateSite(id: string, siteData: Partial<SacredSite>): Promise<{ success: boolean; data: SacredSite }> {
    return this.request(`/sites/${id}`, {
      method: 'PUT',
      body: JSON.stringify(siteData),
    });
  }

  // 删除圣地（管理功能）
  async deleteSite(id: string): Promise<{ success: boolean; message: string }> {
    return this.request(`/sites/${id}`, {
      method: 'DELETE',
    });
  }
}

export const apiClient = new ApiClient();
