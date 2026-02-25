import { createContext, useState, useEffect, useContext } from 'react';
import { auth, db } from '../services/firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut 
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // User object từ Firebase
  const [role, setRole] = useState(null); // 'admin' | 'user' | 'lab'
  const [loading, setLoading] = useState(true);

  // 1. Đăng ký tài khoản mới
  const register = async (email, password, fullName) => {
    const res = await createUserWithEmailAndPassword(auth, email, password);
    const newUser = res.user;
    await setDoc(doc(db, "users", newUser.uid), {
      email: email,
      fullName: fullName,
      role: 'user',
      createdAt: new Date().toISOString()
    });
    
    return newUser;
  };

  // 2. Đăng nhập
  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  // 3. Đăng xuất
  const logout = () => {
    
    return signOut(auth);
  };

  // 4. Theo dõi trạng thái đăng nhập (Tự động chạy khi F5 trang)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      if (currentUser) {
        // Nếu đã login, lấy thêm Role từ Database
        const userDoc = await getDoc(doc(db, "users", currentUser.uid));
        if (userDoc.exists()) {
          setUser({ ...currentUser, ...userDoc.data() }); // Gộp info
          setRole(userDoc.data().role);
        } else {
          setUser(currentUser);
        }
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, role, login, register, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Hook custom để dùng nhanh
export const useAuth = () => useContext(AuthContext);