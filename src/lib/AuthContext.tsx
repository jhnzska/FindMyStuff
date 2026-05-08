import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: "admin" | "user";
  honestyPoints: number;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  loginAsMock: (email: string, role: "admin" | "user") => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  isAdmin: false,
  loginAsMock: () => {},
  logout: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [mockMode, setMockMode] = useState(false);

  // Load mock user from localStorage on mount
  useEffect(() => {
    const savedMock = localStorage.getItem("mock_user_profile");
    if (savedMock) {
      try {
        const profile = JSON.parse(savedMock);
        setProfile(profile);
        setMockMode(true);
        setLoading(false);
      } catch (e) {
        console.error("Failed to load mock user", e);
      }
    }
  }, []);

  useEffect(() => {
    if (mockMode) return; // Skip Firebase listeners if in mock mode

    const unsubscribe = onAuthStateChanged(auth, async (fireUser) => {
      setUser(fireUser);
      if (fireUser) {
        try {
          const userDoc = await getDoc(doc(db, "users", fireUser.uid));
          if (userDoc.exists()) {
            setProfile(userDoc.data() as UserProfile);
          } else {
            const newUser: UserProfile = {
              uid: fireUser.uid,
              email: fireUser.email!,
              name: fireUser.displayName || fireUser.email?.split("@")[0] || "Anonymous",
              role: "user",
              honestyPoints: 0,
            };
            await setDoc(doc(db, "users", fireUser.uid), newUser);
            setProfile(newUser);
          }
        } catch (error) {
          console.error("Auth provider error:", error);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [mockMode]);

  const loginAsMock = async (email: string, role: "admin" | "user") => {
    setLoading(true);
    const uid = "user_" + email.replace(/[^a-zA-Z0-9]/g, "_");
    
    try {
      // Check if profile exists first to avoid resetting data
      const userRef = doc(db, "users", uid);
      const existingDoc = await getDoc(userRef);
      
      let userProfile: UserProfile;
      if (existingDoc.exists()) {
        userProfile = existingDoc.data() as UserProfile;
      } else {
        userProfile = {
          uid: uid,
          email,
          name: email.split("@")[0],
          role,
          honestyPoints: role === "user" ? 10 : 0,
        };
        // Save to Firestore so data persists across sessions for this email
        await setDoc(userRef, userProfile);
      }

      setProfile(userProfile);
      setMockMode(true);
      setLoading(false);
      localStorage.setItem("mock_user_profile", JSON.stringify(userProfile));
      return userProfile;
    } catch (e) {
      console.warn("Firestore sync failed, using purely local", e);
      const localProfile: UserProfile = {
        uid: uid,
        email,
        name: email.split("@")[0],
        role,
        honestyPoints: role === "user" ? 10 : 0,
      };
      setProfile(localProfile);
      setMockMode(true);
      setLoading(false);
      localStorage.setItem("mock_user_profile", JSON.stringify(localProfile));
      return localProfile;
    }
  };

  const logout = async () => {
    if (mockMode) {
      setProfile(null);
      setMockMode(false);
      localStorage.removeItem("mock_user_profile");
    } else {
      await auth.signOut();
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      loading, 
      isAdmin: profile?.role === "admin",
      loginAsMock,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
