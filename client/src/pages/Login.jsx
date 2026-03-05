import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiSparkles } from 'react-icons/hi2';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault(); setLoading(true);
        try {
            const { data } = await api.post('/auth/login', form);
            login(data, { accessToken: data.accessToken, refreshToken: data.refreshToken });
            toast.success(`Welcome back, ${data.name.split(' ')[0]}!`);
            navigate(data.role === 'admin' ? '/admin' : '/');
        } catch (err) { toast.error(err.response?.data?.message || 'Login failed'); }
        finally { setLoading(false); }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                    <div style={{ fontSize: '2rem', color: 'var(--primary-light)', marginBottom: 8 }}><HiSparkles /></div>
                    <h1 className="auth-title">Welcome Back</h1>
                    <p className="auth-sub">Sign in to your ShopAI account</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
                    </div>
                    <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button>
                </form>
                <div style={{ marginTop: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>No account? <Link to="/register" className="auth-link">Create one</Link></div>
                <div style={{ marginTop: 16, padding: '12px', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <strong style={{ color: 'var(--text)' }}>Demo:</strong> admin@shopai.com / Admin@123 &nbsp;|&nbsp; user@shopai.com / User@123
                </div>
            </div>
        </div>
    );
}
