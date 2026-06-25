import React, { useEffect, useRef } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const features = [
  { icon: '⚡', label: 'Real-time messaging' },
  { icon: '📞', label: 'Audio & video calls' },
  { icon: '👥', label: 'Group conversations' },
  { icon: '📎', label: 'File sharing up to 20MB' },
  { icon: '🔒', label: 'End-to-end encrypted' },
  { icon: '🌐', label: 'Works everywhere' },
];

const FloatingParticle = ({ style }) => (
  <div style={{
    position: 'absolute',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))',
    filter: 'blur(60px)',
    animation: 'float 8s ease-in-out infinite',
    ...style,
  }} />
);

const LoginPage = () => {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleSuccess = async (credentialResponse) => {
    const ok = await loginWithGoogle(credentialResponse.credential);
    if (ok) navigate('/');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background blobs */}
      <FloatingParticle style={{ width: 500, height: 500, top: '-200px', left: '-150px', animationDelay: '0s' }} />
      <FloatingParticle style={{ width: 400, height: 400, bottom: '-150px', right: '-100px', animationDelay: '3s' }} />
      <FloatingParticle style={{ width: 300, height: 300, top: '40%', left: '50%', animationDelay: '1.5s', background: 'rgba(6,182,212,0.1)' }} />

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-20px) scale(1.02); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .login-card {
          animation: fadeUp 0.6s ease forwards;
        }
        .feature-chip {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 14px;
          background: rgba(30,41,59,0.8);
          border: 1px solid rgba(148,163,184,0.1);
          border-radius: 9999px;
          font-size: 13px;
          color: var(--text-secondary);
          backdrop-filter: blur(8px);
          animation: fadeUp 0.6s ease forwards;
        }
      `}</style>

      <div className="login-card" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        maxWidth: 480,
        width: '100%',
        padding: '48px 36px',
        background: 'rgba(30,41,59,0.7)',
        backdropFilter: 'blur(24px)',
        border: '1px solid rgba(148,163,184,0.1)',
        borderRadius: 28,
        boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
        zIndex: 10,
        margin: '24px',
        textAlign: 'center',
      }}>
        {/* Logo */}
        <div style={{ marginBottom: 8 }}>
          <div style={{
            width: 72, height: 72,
            borderRadius: 20,
            background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36, margin: '0 auto 16px',
            boxShadow: '0 8px 32px rgba(99,102,241,0.4)',
          }}>💬</div>
          <div className="logo" style={{ fontSize: 40, marginBottom: 4 }}>MSG APP</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.5 }}>
            Most Welcome in MSG APP for communication
          </p>
        </div>

        {/* Feature chips */}
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 8,
          justifyContent: 'center', margin: '28px 0',
        }}>
          {features.map((f, i) => (
            <div key={i} className="feature-chip" style={{ animationDelay: `${i * 0.08}s` }}>
              <span>{f.icon}</span> {f.label}
            </div>
          ))}
        </div>

        {/* Google Sign In */}
        <div style={{ width: '100%', marginBottom: 20 }}>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
            Sign in to get started
          </p>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <GoogleLogin
              onSuccess={handleSuccess}
              onError={() => {}}
              theme="filled_black"
              shape="pill"
              size="large"
              text="continue_with"
              useOneTap={false}
            />
          </div>
        </div>

        <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          This application is built by Manjeet Rajak
          <br /> 
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
