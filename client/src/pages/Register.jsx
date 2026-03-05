import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiSparkles } from 'react-icons/hi2';

export default function Register() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password.length < 6) { toast.error('Password must be 6+ characters'); return; }
        setLoading(true);
        try {
            const { data } = await api.post('/auth/register', form);
            login(data, { accessToken: data.accessToken, refreshToken: data.refreshToken });
            toast.success('Account created! Welcome 🎉'); navigate('/');
        } catch (err) { toast.error(err.response?.data?.message || 'Registration failed'); }
        finally { setLoading(false); }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                    <div style={{ fontSize: '2rem', color: 'var(--primary-light)', marginBottom: 8 }}><HiSparkles /></div>
                    <h1 className="auth-title">Join ShopAI</h1>
                    <p className="auth-sub">Create your account and start shopping smarter</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group"><label className="form-label">Full Name</label><input className="input" type="text" placeholder="John Doe" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                    <div className="form-group"><label className="form-label">Email</label><input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
                    <div className="form-group"><label className="form-label">Password</label><input className="input" type="password" placeholder="Min. 6 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /></div>
                    <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Account'}</button>
                </form>
                <div style={{ marginTop: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Already have an account? <Link to="/login" className="auth-link">Sign in</Link></div>
            </div>
        </div>
    );
}
