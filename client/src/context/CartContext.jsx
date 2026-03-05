import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    const { user } = useAuth();
    const [cart, setCart] = useState({ items: [], totalPrice: 0 });

    const fetchCart = async () => {
        if (!user) { setCart({ items: [], totalPrice: 0 }); return; }
        try { const { data } = await api.get('/cart'); setCart(data); } catch { }
    };

    useEffect(() => { fetchCart(); }, [user]);

    const addToCart = async (productId, quantity = 1) => {
        if (!user) { toast.error('Please login first'); return false; }
        try {
            const { data } = await api.post('/cart/add', { productId, quantity });
            setCart(data); toast.success('Added to cart!'); return true;
        } catch (e) { toast.error(e.response?.data?.message || 'Failed to add'); return false; }
    };

    const updateItem = async (productId, quantity) => {
        try { const { data } = await api.put(`/cart/${productId}`, { quantity }); setCart(data); }
        catch (e) { toast.error(e.response?.data?.message || 'Error'); }
    };

    const removeItem = async (productId) => {
        try { const { data } = await api.delete(`/cart/${productId}`); setCart(data); toast.success('Item removed'); } catch { }
    };

    const clearCart = () => setCart({ items: [], totalPrice: 0 });
    const itemCount = cart.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;

    return (
        <CartContext.Provider value={{ cart, addToCart, updateItem, removeItem, clearCart, fetchCart, itemCount }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
