import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/apiService';
import { useToast } from './ToastContext';

const AuthContext = createContext();

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};

export const validateLoginId = (id) => {
  if (!id) return 'Login ID is required.';
  if (id.length < 6 || id.length > 12) return 'Must be 6-12 characters.';
  return null;
};

export const validateEmail = (email) => {
  if (!email) return 'Email is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Invalid email address.';
  return null;
};

export const validatePassword = (pwd) => {
  if (!pwd) return 'Password is required.';
  if (pwd.length < 8) return 'Must be at least 8 characters.';
  if (!/[A-Z]/.test(pwd)) return 'Must contain an uppercase letter.';
  if (!/[a-z]/.test(pwd)) return 'Must contain a lowercase letter.';
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) return 'Must contain a special character.';
  return null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    // Check for existing token securely on load
    const token = localStorage.getItem('jwt_token');
    if (token) {
      authApi.getProfile()
        .then(profile => setUser(profile))
        .catch(() => {
          localStorage.removeItem('jwt_token'); // Invalid token
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (loginId, password) => {
    try {
      if (!loginId.trim() || !password) return { success: false, error: 'Login ID and password are required.' };
      
      const response = await authApi.login({ loginId, password });
      
      // Save token and set user
      localStorage.setItem('jwt_token', response.token);
      setUser({
        id: response.id,
        loginId: response.loginId,
        name: response.name,
        email: response.email,
        role: response.role
      });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Login failed.' };
    }
  };

  const signup = async (userData) => {
    try {
      // Basic client-side validation
      if (!userData.loginId || userData.loginId.length < 6 || userData.loginId.length > 12) {
        return { success: false, error: 'Login ID must be 6-12 characters.' };
      }
      if (!userData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)) {
        return { success: false, error: 'Valid email is required.' };
      }
      if (!userData.password || userData.password.length < 8) {
        return { success: false, error: 'Password must be at least 8 characters.' };
      }

      const response = await authApi.signup({
        loginId: userData.loginId,
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: userData.role || 'Inventory Manager'
      });
      
      localStorage.setItem('jwt_token', response.token);
      setUser({
        id: response.id,
        loginId: response.loginId,
        name: response.name,
        email: response.email,
        role: response.role
      });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Signup failed.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('jwt_token');
    setUser(null);
    addToast('Logged out successfully.', 'info');
  };

  const requestPasswordReset = async (email) => {
    try {
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { success: false, error: 'Valid email is required.' };
      }
      const res = await authApi.forgotPassword(email);
      // In production, NEVER return the OTP. This is just mapped to what the excalidraw expects.
      return { success: true, message: res.message, otp: res.otp }; 
    } catch (err) {
      return { success: false, error: err.message || 'Request failed.' };
    }
  };

  const resetPassword = async (email, otp, newPassword) => {
    try {
      if (!newPassword || newPassword.length < 8) {
        return { success: false, error: 'New password must be at least 8 characters.' };
      }
      await authApi.resetPassword({ email, otp, newPassword });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Reset failed.' };
    }
  };

  const updateProfile = async (updates) => {
    try {
      const response = await authApi.updateProfile({ name: updates.name, email: updates.email });
      setUser(prev => ({ ...prev, name: response.name, email: response.email }));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Profile update failed.' };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      signup,
      logout,
      requestPasswordReset,
      resetPassword,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};
