import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebaseConfig";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, updateDoc } from "firebase/firestore";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionBlocked, setSessionBlocked] = useState(false);

  useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
    setLoading(true);

    if (!currentUser) {
      setUser(null);
      setLoading(false);
      return;
    }
    setUser(currentUser);
    setLoading(false);
  });

  return () => unsubscribe();
}, []);

const logout = async () => {
    if(user){
        const userDocRef = doc(db,"users",user.uid);
        await updateDoc(userDocRef,{isActive:false});
    }
    await signOut(auth);
    setUser(null);
    setSessionBlocked(false);
};
return(
    <AuthContext.Provider value={{user,loading,logout,sessionBlocked}}>
        {children}
    </AuthContext.Provider>
);
};

export const useAuth = () => useContext(AuthContext);