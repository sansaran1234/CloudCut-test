const API_URL = 'http://localhost:8080';

export interface AuthResponse {
  token: string;
  user_id: string;
  email: string;
}

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      try {
        const errorData = JSON.parse(errorText);
        throw new Error(errorData.error || 'Login failed');
      } catch (e) {
        throw new Error(errorText || 'Login failed');
      }
    }

    const data = await response.json();
    localStorage.setItem('auth_token', data.token);
    localStorage.setItem('user_email', data.email);
    return data;
  },

  async signup(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      try {
        const errorData = JSON.parse(errorText);
        throw new Error(errorData.error || 'Signup failed');
      } catch (e) {
        throw new Error(errorText || 'Signup failed');
      }
    }

    return response.json();
  },

  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_email');
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('auth_token');
  },

  getUserEmail(): string | null {
    return localStorage.getItem('user_email');
  },

  getUserId(): string | null {
    return localStorage.getItem('user_id');
  }
};
