import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { apiFetch } from "../lib/api";

interface User {
  id: string;
  email: string;
  full_name?: string;
}

interface Session {
  user: User;
  access_token: string;
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: any | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName?: string) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Basic local session check
    const savedSession = localStorage.getItem("melodify_session");
    if (savedSession) {
      try {
        const parsed = JSON.parse(savedSession);
        setSession(parsed);
        setUser(parsed.user);
        // Fetch profile from backend
    apiFetch('/api/auth/profile', {
      headers: {
        'Authorization': `Bearer ${parsed.access_token}`
      }
    })
    .then(res => res.ok ? res.json() : null)
    .then(data => setProfile(data))
    .catch(err => console.error("Profile fetch error:", err))
    .finally(() => setLoading(false));
      } catch (e) {
        localStorage.removeItem("melodify_session");
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const signUp = async (email: string, password: string, displayName?: string) => {
    const response = await apiFetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, full_name: displayName })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Sign up failed');
    }

    const data = await response.json();
    setSession(data.session);
    setUser(data.session.user);
    setProfile(data.profile);
    localStorage.setItem("melodify_session", JSON.stringify(data.session));
    return data;
  };

  const signIn = async (email: string, password: string) => {
    const response = await apiFetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Sign in failed');
    }

    const data = await response.json();
    setSession(data.session);
    setUser(data.session.user);
    setProfile(data.profile);
    localStorage.setItem("melodify_session", JSON.stringify(data.session));
    return data;
  };

  const signOut = async () => {
    localStorage.removeItem("melodify_session");
    setSession(null);
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ session, user, profile, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
