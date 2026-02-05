import { type User, type LoginData, type RegisterData } from "@shared/schema";

const API_BASE = "https://ruralconnect-1-qny2.onrender.com";

class AuthService {
  private token: string | null = null;
  private user: User | null = null;

  constructor() {
    this.token = localStorage.getItem("token");
  }

  getToken(): string | null {
    return this.token;
  }

  getUser(): User | null {
    return this.user;
  }

  setAuth(user: User, token: string) {
    this.user = user;
    this.token = token;
    localStorage.setItem("token", token);
  }

  clearAuth() {
    this.user = null;
    this.token = null;
    localStorage.removeItem("token");
  }

  async login(data: LoginData): Promise<{ user: User; token: string }> {
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Login failed");
    }

    const result = await response.json();
    this.setAuth(result.user, result.token);
    return result;
  }

  async register(data: RegisterData): Promise<{ user: User; token: string }> {
    const response = await fetch(`${API_BASE}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Registration failed");
    }

    const result = await response.json();
    this.setAuth(result.user, result.token);
    return result;
  }

  async getCurrentUser(): Promise<User | null> {
    if (!this.token) return null;

    try {
      const response = await fetch(`${API_BASE}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${this.token}`,
        },
      });

      if (!response.ok) {
        this.clearAuth();
        return null;
      }

      const result = await response.json();
      this.user = result.user;
      return this.user;
    } catch (error) {
      this.clearAuth();
      return null;
    }
  }

  logout() {
    this.clearAuth();
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }
}

export const authService = new AuthService();
