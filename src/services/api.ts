const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

class ApiService {
  private getAuthToken(): string | null {
    return localStorage.getItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = this.getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
        credentials: 'include',
      });

      // Handle network errors (server not reachable)
      if (!response) {
        throw new Error(`Cannot connect to server. Please make sure the backend is running on ${API_BASE_URL.replace('/api', '')}`);
      }

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(`Server returned non-JSON response: ${text.substring(0, 100)}`);
      }

      if (!response.ok) {
        // If unauthorized, clear token and redirect to login
        if (response.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/';
        }
        throw new Error(data.message || data.error || `Server error: ${response.status} ${response.statusText}`);
      }

      return data;
    } catch (error: any) {
      console.error('API Error:', error);
      
      // Handle network/fetch errors specifically
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        throw new Error(`Cannot connect to server at ${API_BASE_URL}. Please ensure:\n1. Backend server is running (cd backend && npm run dev)\n2. Backend is running on port 5000\n3. CORS is properly configured`);
      }
      
      // Re-throw other errors as-is
      throw error;
    }
  }

  // Auth APIs
  async signup(userData: {
    name: string;
    email: string;
    password: string;
    student_id?: string;
    program?: string;
    semester?: string;
    phone?: string;
    cnic?: string;
    address?: string;
    cgpa?: number;
  }) {
    const response = await this.request<{ user: any; token: string }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    if (response.data?.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response;
  }

  async login(email: string, password: string) {
    const response = await this.request<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (response.data?.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response;
  }

  async getProfile() {
    return this.request('/auth/profile');
  }

  async updateProfile(profileData: {
    name?: string;
    program?: string;
    semester?: string;
    phone?: string;
    cnic?: string;
    address?: string;
    cgpa?: number;
  }) {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  // Loan Application APIs
  async createLoanApplication(applicationData: {
    amount: number;
    purpose: string;
    documents?: Array<{
      name: string;
      type: string;
      size?: string;
      file_path?: string;
    }>;
  }) {
    return this.request('/loan-applications', {
      method: 'POST',
      body: JSON.stringify(applicationData),
    });
  }

  async getMyApplications() {
    return this.request('/loan-applications/my-applications');
  }

  async getApplicationById(id: number) {
    return this.request(`/loan-applications/${id}`);
  }

  // Admin Loan Application APIs
  async getAllApplications(status?: string) {
    const endpoint = status ? `/loan-applications?status=${status}` : '/loan-applications';
    return this.request(endpoint);
  }

  async approveApplication(id: number, adminNotes?: string) {
    return this.request(`/loan-applications/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ admin_notes: adminNotes }),
    });
  }

  async rejectApplication(id: number, rejectionReason: string, adminNotes?: string) {
    return this.request(`/loan-applications/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({
        rejection_reason: rejectionReason,
        admin_notes: adminNotes,
      }),
    });
  }

  async dispatchLoan(id: number) {
    return this.request(`/loan-applications/${id}/dispatch`, {
      method: 'POST',
    });
  }

  // Transaction APIs
  async getMyTransactions() {
    return this.request('/transactions/my-transactions');
  }

  async getTransactionById(id: number) {
    return this.request(`/transactions/${id}`);
  }

  // Admin Transaction APIs
  async getAllTransactions() {
    return this.request('/transactions');
  }

  async createTransaction(transactionData: {
    loan_application_id: number;
    user_id: number;
    amount: number;
    transaction_type: 'disbursement' | 'refund' | 'payment';
    description?: string;
  }) {
    return this.request('/transactions', {
      method: 'POST',
      body: JSON.stringify(transactionData),
    });
  }

  // Query APIs
  async createQuery(queryData: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) {
    return this.request('/queries', {
      method: 'POST',
      body: JSON.stringify(queryData),
    });
  }

  // Admin Query APIs
  async getAllQueries(status?: string) {
    const endpoint = status ? `/queries?status=${status}` : '/queries';
    return this.request(endpoint);
  }

  async getQueryById(id: number) {
    return this.request(`/queries/${id}`);
  }

  async replyToQuery(id: number, replyMessage: string) {
    return this.request(`/queries/${id}/reply`, {
      method: 'POST',
      body: JSON.stringify({ reply_message: replyMessage }),
    });
  }

  async updateQueryStatus(id: number, status: string) {
    return this.request(`/queries/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  // User APIs (Admin only)
  async getAllUsers() {
    return this.request('/users');
  }

  async getUserById(id: number) {
    return this.request(`/users/${id}`);
  }

  async updateUser(id: number, userData: {
    name?: string;
    program?: string;
    semester?: string;
    phone?: string;
    cnic?: string;
    address?: string;
    cgpa?: number;
    status?: string;
  }) {
    return this.request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  // Dashboard APIs (Admin only)
  async getAdminDashboard() {
    return this.request('/dashboard');
  }
}

export default new ApiService();
