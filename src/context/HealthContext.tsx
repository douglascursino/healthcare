import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, MeasurementRecord, BmiStatus, ViewType } from '../types';
import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  deleteDoc 
} from 'firebase/firestore';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  updateProfile, 
  onAuthStateChanged,
  sendEmailVerification
} from 'firebase/auth';
import { db, auth, isFirebaseConfigured } from '../firebase';

interface HealthContextType {
  currentUser: User | null;
  records: MeasurementRecord[];
  activeView: ViewType;
  darkMode: boolean;
  isRegistered: boolean;
  navTo: (view: ViewType) => void;
  toggleDarkMode: () => void;
  registerUser: (name: string, email: string, password: string) => Promise<boolean>;
  loginUser: (email: string, password: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<void>;
  logoutUser: () => void;
  addRecord: (height: number, weight: number, age: number, date: string) => void;
  deleteRecord: (id: string) => void;
  clearAllRecords: () => Promise<void>;
  registerScreenActive: boolean;
  setRegisterScreenActive: (active: boolean) => void;
  isFirebaseActive: boolean;
  authLoading: boolean;
  emailVerified: boolean;
  sendVerification: () => Promise<void>;
  reloadUser: () => Promise<void>;
}

const HealthContext = createContext<HealthContextType | undefined>(undefined);

// Helper to determine status
export const calculateBmiStatus = (bmi: number): BmiStatus => {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Healthy';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
};

const defaultUser: User = {
  id: 'usr-1',
  name: 'Douglas Garcia',
  email: 'douglasawake@gmail.com',
  avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvRWOJZZ9KtPNZ0E0u9AZ_cEoBYpFZUf1lcwQFndZg4DBAOs9ckadgJ-5-5ryUKDVt82tuEOh68s5hjCifsYDUnp8JjTcsWy-WV7P8jyQEr7N2wE0fqrE8hKzB2YnW7y48w0s4jjEXgd8XQ7HzdbY8ZquKWFhAlDqHfmX9AiBNhlU63ibfOWFmkUOTHgl652OYegHJQlt2l4oKMzbGunVBFmHpCT7Kcwyv0_k06k-UeQ60k_Q8eWXbNTxsIZlqUKRgm2VCHe5Pxm4',
};

const seedRecords = (userId: string): MeasurementRecord[] => [
  {
    id: 'rec-1',
    userId,
    date: '2026-06-12',
    height: 1.80,
    weight: 72.5,
    age: 26,
    bmi: 22.4,
    status: 'Healthy',
  },
  {
    id: 'rec-2',
    userId,
    date: '2026-04-28',
    height: 1.80,
    weight: 73.1,
    age: 26,
    bmi: 22.6,
    status: 'Healthy',
  },
  {
    id: 'rec-3',
    userId,
    date: '2026-04-10',
    height: 1.80,
    weight: 74.8,
    age: 26,
    bmi: 23.1,
    status: 'Healthy',
  },
  {
    id: 'rec-4',
    userId,
    date: '2026-03-15',
    height: 1.80,
    weight: 74.8,
    age: 26,
    bmi: 23.1,
    status: 'Healthy',
  },
  {
    id: 'rec-5',
    userId,
    date: '2026-02-12',
    height: 1.80,
    weight: 76.1,
    age: 26,
    bmi: 23.5,
    status: 'Healthy',
  },
  {
    id: 'rec-6',
    userId,
    date: '2026-01-10',
    height: 1.80,
    weight: 77.1,
    age: 26,
    bmi: 23.8,
    status: 'Healthy',
  },
];

export const HealthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    if (isFirebaseConfigured) return null;
    const stored = localStorage.getItem('hc_user');
    return stored ? JSON.parse(stored) : defaultUser; // Login automático com usuário demonstração para melhor experiência no fallback local
  });

  const [authLoading, setAuthLoading] = useState<boolean>(isFirebaseConfigured);
  const [emailVerified, setEmailVerified] = useState<boolean>(true);
  const [records, setRecords] = useState<MeasurementRecord[]>([]);
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [registerScreenActive, setRegisterScreenActive] = useState(false);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const stored = localStorage.getItem('hc_dark_mode');
    return stored === 'true';
  });

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
          const user: User = {
            id: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Usuário',
            email: firebaseUser.email || '',
            avatarUrl: firebaseUser.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(firebaseUser.displayName || firebaseUser.email || 'user')}`,
          };
          setCurrentUser(user);
          setEmailVerified(firebaseUser.emailVerified);
        } else {
          setCurrentUser(null);
          setEmailVerified(true);
        }
        setAuthLoading(false);
      });
      return () => unsubscribe();
    } else {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    // Aplica o modo escuro ao elemento raiz do documento
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('hc_dark_mode', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      if (currentUser) {
        localStorage.setItem('hc_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('hc_user');
      }
    }
  }, [currentUser]);

  // Sincronização e Busca de Registros no Firebase Firestore ou LocalStorage
  const fetchRecords = async (uid: string) => {
    if (!isFirebaseConfigured || !db) {
      // Fallback local caso o Firebase não esteja ativo
      const stored = localStorage.getItem(`hc_records_${uid}`);
      if (stored) {
        setRecords(JSON.parse(stored));
      } else {
        const seeded = seedRecords(uid);
        setRecords(seeded);
        localStorage.setItem(`hc_records_${uid}`, JSON.stringify(seeded));
      }
      return;
    }

    try {
      console.log('Buscando registros no Firestore (coleção dados) para o UID:', uid);
      const recordsRef = collection(db, 'dados', uid, 'medicoes');
      const recordsSnap = await getDocs(recordsRef);
      
      const fetchedRecords: MeasurementRecord[] = [];

      if (recordsSnap.empty) {
        // Se a coleção estiver vazia, inicializar com seeds no Firestore
        const seeded = seedRecords(uid);
        for (const rec of seeded) {
          const recRef = doc(db, 'dados', uid, 'medicoes', rec.id);
          const recordToSave = { ...rec, name: currentUser?.name || 'Douglas Garcia' };
          await setDoc(recRef, recordToSave);
          fetchedRecords.push(recordToSave);
        }
      } else {
        recordsSnap.forEach((docSnap) => {
          const data = docSnap.data();
          fetchedRecords.push({
            id: docSnap.id,
            userId: data.userId || uid,
            date: data.date || '',
            height: Number(data.height) || 0,
            weight: Number(data.weight) || 0,
            age: Number(data.age) || 0,
            bmi: Number(data.bmi) || 0,
            status: data.status || 'Healthy',
            name: data.name || '',
          });
        });
      }

      // Ordenar por data decrescente (mais recentes primeiro)
      fetchedRecords.sort((a, b) => b.date.localeCompare(a.date));
      setRecords(fetchedRecords);
    } catch (error) {
      console.error('Erro ao buscar registros do Firestore:', error);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchRecords(currentUser.id);
    } else {
      setRecords([]);
    }
  }, [currentUser]);

  const navTo = (view: ViewType) => {
    setActiveView(view);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const registerUser = async (name: string, email: string, password: string): Promise<boolean> => {
    if (isFirebaseConfigured && auth) {
      try {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        if (credential.user) {
          await updateProfile(credential.user, {
            displayName: name,
            photoURL: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`
          });
          
          try {
            await sendEmailVerification(credential.user);
            console.log('E-mail de verificação enviado com sucesso para:', email);
          } catch (sendErr) {
            console.error('Erro ao enviar e-mail de verificação automático:', sendErr);
          }

          setRegisterScreenActive(false);
          navTo('dashboard');
          return true;
        }
        return false;
      } catch (error: any) {
        console.error('Erro de registro no Firebase Auth:', error);
        throw error;
      }
    } else {
      const registrations = JSON.parse(localStorage.getItem('hc_registrations') || '[]');
      if (registrations.find((r: any) => r.email.toLowerCase() === email.toLowerCase())) {
        return false; // Usuário já existe
      }

      const newUser: User = {
        id: 'usr-' + Date.now(),
        name,
        email,
        avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      };

      registrations.push({ email, password, user: newUser });
      localStorage.setItem('hc_registrations', JSON.stringify(registrations));

      // Logar imediatamente
      setCurrentUser(newUser);
      setRegisterScreenActive(false);
      navTo('dashboard');
      return true;
    }
  };

  const loginUser = async (email: string, password: string): Promise<boolean> => {
    if (isFirebaseConfigured && auth) {
      try {
        await signInWithEmailAndPassword(auth, email, password);
        navTo('dashboard');
        return true;
      } catch (error: any) {
        console.error('Erro de login no Firebase Auth:', error);
        throw error;
      }
    } else {
      const registrations = JSON.parse(localStorage.getItem('hc_registrations') || '[]');
      const match = registrations.find(
        (r: any) => r.email.toLowerCase() === email.toLowerCase() && r.password === password
      );

      if (match) {
        setCurrentUser(match.user);
        navTo('dashboard');
        return true;
      }

      return false;
    }
  };

  const loginWithGoogle = async () => {
    if (isFirebaseConfigured && auth) {
      try {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
        navTo('dashboard');
      } catch (error: any) {
        console.error('Erro de login com Google no Firebase Auth:', error);
        throw error;
      }
    } else {
      const googleUser: User = {
        id: 'goog-1',
        name: 'Dr. Douglas Garcia',
        email: 'douglasawake@gmail.com',
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvRWOJZZ9KtPNZ0E0u9AZ_cEoBYpFZUf1lcwQFndZg4DBAOs9ckadgJ-5-5ryUKDVt82tuEOh68s5hjCifsYDUnp8JjTcsWy-WV7P8jyQEr7N2wE0fqrE8hKzB2YnW7y48w0s4jjEXgd8XQ7HzdbY8ZquKWFhAlDqHfmX9AiBNhlU63ibfOWFmkUOTHgl652OYegHJQlt2l4oKMzbGunVBFmHpCT7Kcwyv0_k06k-UeQ60k_Q8eWXbNTxsIZlqUKRgm2VCHe5Pxm4',
      };
      setCurrentUser(googleUser);
      navTo('dashboard');
    }
  };

  const logoutUser = () => {
    if (isFirebaseConfigured && auth) {
      signOut(auth).catch(err => console.error('Erro de logout no Firebase Auth:', err));
    } else {
      setCurrentUser(null);
    }
  };

  const sendVerification = async () => {
    if (isFirebaseConfigured && auth && auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const reloadUser = async () => {
    if (isFirebaseConfigured && auth && auth.currentUser) {
      await auth.currentUser.reload();
      const updatedUser = auth.currentUser;
      setEmailVerified(updatedUser.emailVerified);
      if (updatedUser) {
        const user: User = {
          id: updatedUser.uid,
          name: updatedUser.displayName || updatedUser.email?.split('@')[0] || 'Usuário',
          email: updatedUser.email || '',
          avatarUrl: updatedUser.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(updatedUser.displayName || updatedUser.email || 'user')}`,
        };
        setCurrentUser(user);
      }
    }
  };

  const addRecord = async (height: number, weight: number, age: number, date: string) => {
    if (!currentUser) return;

    const rawBmi = weight / (height * height);
    const bmi = parseFloat(rawBmi.toFixed(1));
    const status = calculateBmiStatus(bmi);
    const id = 'rec-' + Date.now();

    const newRecord: MeasurementRecord = {
      id,
      userId: currentUser.id,
      date,
      height,
      weight,
      age,
      bmi,
      status,
      name: currentUser.name, // Nome do usuário
    };

    // Atualiza o estado local
    setRecords(prev => [newRecord, ...prev]);

    if (isFirebaseConfigured && db) {
      try {
        const recRef = doc(db, 'dados', currentUser.id, 'medicoes', id);
        await setDoc(recRef, newRecord);
      } catch (error) {
        console.error('Erro ao adicionar registro no Firestore:', error);
      }
    } else {
      const uid = currentUser.id;
      const stored = JSON.parse(localStorage.getItem(`hc_records_${uid}`) || '[]');
      localStorage.setItem(`hc_records_${uid}`, JSON.stringify([newRecord, ...stored]));
    }
  };

  const deleteRecord = async (id: string) => {
    if (!currentUser) return;

    // Atualiza o estado local
    setRecords(prev => prev.filter(r => r.id !== id));

    if (isFirebaseConfigured && db) {
      try {
        const recRef = doc(db, 'dados', currentUser.id, 'medicoes', id);
        await deleteDoc(recRef);
      } catch (error) {
        console.error('Erro ao deletar registro no Firestore:', error);
      }
    } else {
      const uid = currentUser.id;
      const stored = JSON.parse(localStorage.getItem(`hc_records_${uid}`) || '[]');
      const filtered = stored.filter((r: any) => r.id !== id);
      localStorage.setItem(`hc_records_${uid}`, JSON.stringify(filtered));
    }
  };

  const clearAllRecords = async () => {
    if (!currentUser) return;

    const uid = currentUser.id;

    if (isFirebaseConfigured && db) {
      try {
        const recordsRef = collection(db, 'dados', uid, 'medicoes');
        const recordsSnap = await getDocs(recordsRef);
        const batchPromises: Promise<void>[] = [];
        recordsSnap.forEach((docSnap) => {
          batchPromises.push(deleteDoc(docSnap.ref));
        });
        await Promise.all(batchPromises);
      } catch (error) {
        console.error('Erro ao limpar histórico no Firestore:', error);
        throw error;
      }
    }

    // Limpa do armazenamento local
    localStorage.removeItem(`hc_records_${uid}`);
    localStorage.removeItem('hc_records');

    // Limpa o estado local
    setRecords([]);
  };

  return (
    <HealthContext.Provider
      value={{
        currentUser,
        records: records.filter(r => r.userId === (currentUser?.id || '')),
        activeView,
        darkMode,
        isRegistered: currentUser !== null,
        navTo,
        toggleDarkMode,
        registerUser,
        loginUser,
        loginWithGoogle,
        logoutUser,
        addRecord,
        deleteRecord,
        clearAllRecords,
        registerScreenActive,
        setRegisterScreenActive,
        isFirebaseActive: isFirebaseConfigured,
        authLoading,
        emailVerified,
        sendVerification,
        reloadUser
      }}
    >
      {children}
    </HealthContext.Provider>
  );
};

export const useHealth = () => {
  const context = useContext(HealthContext);
  if (context === undefined) {
    throw new Error('useHealth deve ser utilizado dentro de um HealthProvider');
  }
  return context;
};
