const API_URL = 'http://localhost:8081';

export interface Asset {
  id: string;
  name: string;
  duration_ms: number;
  status: 'processing' | 'ready' | 'error';
}

export const assetService = {
  async upload(projectId: string, file: File): Promise<string> {
    const formData = new FormData();
    formData.append('name', file.name);
    formData.append('file', file);

    const response = await fetch(`${API_URL}/projects/${projectId}/assets/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Upload failed');
    }

    return response.json();
  },

  async getAsset(assetId: string): Promise<Asset> {
    const response = await fetch(`${API_URL}/assets/${assetId}`);
    if (!response.ok) throw new Error('Failed to fetch asset');
    return response.json();
  },

  async getStreamingUrl(assetId: string): Promise<string> {
    return `${API_URL}/assets/${assetId}/stream`;
  }
};
