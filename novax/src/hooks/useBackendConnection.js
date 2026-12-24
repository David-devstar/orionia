import { useState, useEffect } from 'react';
import apiService from '../services/api';

export const useBackendConnection = () => {
    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [backendStatus, setBackendStatus] = useState(null);

    const testConnection = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await apiService.testConnection();
            setIsConnected(true);
            setBackendStatus(response);
            console.log('Backend connected successfully:', response);
        } catch (err) {
            setIsConnected(false);
            setError(err.message);
            console.error('Backend connection failed:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const getHealthStatus = async () => {
        try {
            const health = await apiService.getHealthStatus();
            setBackendStatus(prev => ({ ...prev, health }));
            return health;
        } catch (err) {
            console.error('Health check failed:', err);
            return null;
        }
    };

    useEffect(() => {
        testConnection();

        // Set up periodic health checks every 30 seconds
        const healthInterval = setInterval(() => {
            if (isConnected) {
                getHealthStatus();
            }
        }, 30000);

        return () => clearInterval(healthInterval);
    }, []);

    return {
        isConnected,
        isLoading,
        error,
        backendStatus,
        testConnection,
        getHealthStatus
    };
};