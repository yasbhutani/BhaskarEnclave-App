import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { api } from "../services/api";
import { storage } from "../services/storage";
import { User } from "../types/user";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (payload: Record<string, any>) => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (payload: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = "bhaskar_token";
const USER_KEY = "bhaskar_user";

const normalizeUser = (data: any): User => {
  return {
    ...data,
    id: data?.id || data?._id,
    role: data?.role || "member",
    familyMembers: (data?.familyMembers || []).map(
      (member: any, index: number) => ({
        ...member,
        id: member?.id || member?._id || `family-${index}`,
      }),
    ),
  };
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    restoreSession();
  }, []);

  const restoreSession = async () => {
    try {
      const storedToken = await storage.getItem(TOKEN_KEY);
      const storedUser = await storage.getItem(USER_KEY);

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(normalizeUser(JSON.parse(storedUser)));
      }
    } catch {
      await storage.deleteItem(TOKEN_KEY);
      await storage.deleteItem(USER_KEY);
    } finally {
      setLoading(false);
    }
  };

  const saveSession = async (nextToken: string, nextUser: User) => {
    const formattedUser = normalizeUser(nextUser);

    setToken(nextToken);
    setUser(formattedUser);

    await storage.setItem(TOKEN_KEY, nextToken);
    await storage.setItem(USER_KEY, JSON.stringify(formattedUser));
  };

  const login = async (email: string, password: string) => {
    const response = await api.post("/api/login", {
      email,
      password,
    });

    const nextToken = response.data?.token;
    const nextUser = response.data?.user;

    if (!nextToken || !nextUser) {
      throw new Error("Invalid login response from server.");
    }

    await saveSession(nextToken, nextUser);
  };

  const signup = async (payload: Record<string, any>) => {
    await api.post("/api/register", {
      name: payload.name,
      email: payload.email,
      password: payload.password,
      contactNumber: payload.contactNumber,
      age: payload.age,
      flatNumber: payload.flatNumber,
      occupation: payload.occupation,
    });
  };

  const refreshProfile = async () => {
    const response = await api.get("/api/me");

    const updatedUser = normalizeUser(response.data);

    setUser(updatedUser);
    await storage.setItem(USER_KEY, JSON.stringify(updatedUser));
  };

  const updateProfile = async (payload: Partial<User>) => {
    const response = await api.put("/api/update", payload);

    const updatedUser = normalizeUser(response.data.user);

    setUser(updatedUser);
    await storage.setItem(USER_KEY, JSON.stringify(updatedUser));
  };

  const logout = async () => {
    setUser(null);
    setToken(null);

    await storage.deleteItem(TOKEN_KEY);
    await storage.deleteItem(USER_KEY);

  };

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAdmin,
      login,
      signup,
      refreshProfile,
      updateProfile,
      logout,
    }),
    [user, token, loading, isAdmin],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
