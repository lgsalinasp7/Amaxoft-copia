import { useState } from "react";

export function useEmailVerification(quotationEmail?: string) {
  const [isNewUser, setIsNewUser] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);

  const checkEmailExists = async (email: string) => {
    if (!email || email === quotationEmail) {
      setIsNewUser(false);
      return;
    }

    setCheckingEmail(true);
    try {
      const response = await fetch(`/api/users/check-email?email=${encodeURIComponent(email)}`);
      const result = await response.json();

      if (result.success) {
        setIsNewUser(!result.data.exists);
      } else {
        setIsNewUser(true); // Asumir nuevo usuario si hay error
      }
    } catch (error) {
      console.error("Error checking email:", error);
      setIsNewUser(true); // Asumir nuevo usuario si hay error
    } finally {
      setCheckingEmail(false);
    }
  };

  return { isNewUser, checkingEmail, checkEmailExists, setIsNewUser };
}
