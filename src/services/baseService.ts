import { Base, BaseRequest, BaseConfiguration, BaseConfigurationRequest, TipoBase } from '@/types/base';
import { API_BASE_URL } from '@/lib/api';
import { authorizedFetch } from '@/services/httpClient';

const BASE_URL = `${API_BASE_URL}/api/bases`;
const request = authorizedFetch;

export const baseService = {
  // Base operations
  async createBase(data: BaseRequest): Promise<Base> {
    const response = await request(BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create base');
    }

    return response.json();
  },

  async getBaseById(id: string): Promise<Base> {
    const response = await request(`${BASE_URL}/${id}`);
    
    if (!response.ok) {
      throw new Error('Base not found');
    }

    return response.json();
  },

  async getBaseByCnpj(cnpj: string): Promise<Base> {
    const response = await request(`${BASE_URL}/cnpj/${cnpj}`);
    
    if (!response.ok) {
      throw new Error('Base not found');
    }

    return response.json();
  },

  async getAllBases(): Promise<Base[]> {
    const response = await request(BASE_URL);
    
    if (!response.ok) {
      throw new Error('Failed to fetch bases');
    }

    return response.json();
  },

  async getActiveBases(): Promise<Base[]> {
    const response = await request(`${BASE_URL}/active`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch active bases');
    }

    return response.json();
  },

  async getBasesByType(tipoBase: TipoBase): Promise<Base[]> {
    const response = await request(`${BASE_URL}/type/${tipoBase}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch bases by type');
    }

    return response.json();
  },

  async getBasesByState(uf: string): Promise<Base[]> {
    const response = await request(`${BASE_URL}/state/${uf}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch bases by state');
    }

    return response.json();
  },

  async getBasesByCity(municipio: string): Promise<Base[]> {
    const response = await request(`${BASE_URL}/city/${municipio}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch bases by city');
    }

    return response.json();
  },

  async searchBases(term: string): Promise<Base[]> {
    const response = await request(`${BASE_URL}/search?term=${encodeURIComponent(term)}`);
    
    if (!response.ok) {
      throw new Error('Failed to search bases');
    }

    return response.json();
  },

  async updateBase(id: string, data: BaseRequest): Promise<Base> {
    const response = await request(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update base');
    }

    return response.json();
  },

  async deleteBase(id: string): Promise<void> {
    const response = await request(`${BASE_URL}/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Failed to delete base');
    }
  },

  async activateBase(id: string): Promise<Base> {
    const response = await request(`${BASE_URL}/${id}/activate`, {
      method: 'PATCH',
    });

    if (!response.ok) {
      throw new Error('Failed to activate base');
    }

    return response.json();
  },

  async deactivateBase(id: string): Promise<Base> {
    const response = await request(`${BASE_URL}/${id}/deactivate`, {
      method: 'PATCH',
    });

    if (!response.ok) {
      throw new Error('Failed to deactivate base');
    }

    return response.json();
  },

  async checkCnpj(cnpj: string): Promise<boolean> {
    const response = await request(`${BASE_URL}/check-cnpj/${cnpj}`);
    
    if (!response.ok) {
      throw new Error('Failed to check CNPJ');
    }

    return response.json();
  },

  // Configuration operations
  async createConfiguration(baseId: string, data: BaseConfigurationRequest): Promise<BaseConfiguration> {
    const response = await request(`${BASE_URL}/${baseId}/configurations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...data, baseId }),
    });

    if (!response.ok) {
      throw new Error('Failed to create configuration');
    }

    return response.json();
  },

  async getConfigurations(baseId: string): Promise<BaseConfiguration[]> {
    const response = await request(`${BASE_URL}/${baseId}/configurations`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch configurations');
    }

    return response.json();
  },

  async getConfigurationByKey(baseId: string, chave: string): Promise<BaseConfiguration> {
    const response = await request(`${BASE_URL}/${baseId}/configurations/key/${chave}`);
    
    if (!response.ok) {
      throw new Error('Configuration not found');
    }

    return response.json();
  },

  async getNonSensitiveConfigurations(baseId: string): Promise<BaseConfiguration[]> {
    const response = await request(`${BASE_URL}/${baseId}/configurations/non-sensitive`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch non-sensitive configurations');
    }

    return response.json();
  },

  async updateConfiguration(id: string, data: BaseConfigurationRequest): Promise<BaseConfiguration> {
    const response = await request(`${BASE_URL}/${data.baseId}/configurations/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update configuration');
    }

    return response.json();
  },

  async updateConfigurationValue(baseId: string, chave: string, valor: string): Promise<BaseConfiguration> {
    const response = await request(`${BASE_URL}/${baseId}/configurations/key/${chave}/value?valor=${encodeURIComponent(valor)}`, {
      method: 'PATCH',
    });

    if (!response.ok) {
      throw new Error('Failed to update configuration value');
    }

    return response.json();
  },

  async deleteConfiguration(id: string): Promise<void> {
    const response = await request(`${BASE_URL}/configurations/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Failed to delete configuration');
    }
  },

  async checkConfigurationKey(baseId: string, chave: string): Promise<boolean> {
    const response = await request(`${BASE_URL}/${baseId}/configurations/check-key/${chave}`);
    
    if (!response.ok) {
      throw new Error('Failed to check configuration key');
    }

    return response.json();
  }
};

