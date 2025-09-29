"use client";

import { useState, useEffect, useCallback } from 'react';
import type { Policy } from '@/lib/types';
import { useLocalStorage } from './use-local-storage';

const STORAGE_KEY = 'lifeInsurancePolicies';

export function usePolicies() {
  const [storedPolicies, setStoredPolicies] = useLocalStorage<Policy[]>(STORAGE_KEY, []);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);


  useEffect(() => {
    setPolicies(storedPolicies);
    setIsLoaded(true);
  }, [storedPolicies]);

  useEffect(() => {
    if (isLoaded) {
      setStoredPolicies(policies);
    }
  }, [policies, isLoaded, setStoredPolicies]);

  const addPolicy = useCallback((newPolicyData: Omit<Policy, 'id'>) => {
    const newPolicy: Policy = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      ...newPolicyData,
    };
    setPolicies(prevPolicies => [...prevPolicies, newPolicy]);
  }, []);

  const updatePolicy = useCallback((id: string, updatedPolicyData: Partial<Omit<Policy, 'id'>>) => {
    setPolicies(prevPolicies =>
      prevPolicies.map(p =>
        p.id === id ? { ...p, ...updatedPolicyData } : p
      )
    );
  }, []);

  const deletePolicy = useCallback((id: string) => {
    setPolicies(prevPolicies => prevPolicies.filter(p => p.id !== id));
  }, []);

  return { policies, addPolicy, updatePolicy, deletePolicy, isLoaded };
}
