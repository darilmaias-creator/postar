import React from 'react';
import { Store, LogIn, ArrowRight } from 'lucide-react';
import '../index.css';

interface OnboardingProps {
  onComplete: () => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  return (
    <div className="onboarding-container animate-fade-in" style={styles.container}>
      <div style={styles.content}>
        <div style={styles.logoContainer}>
          <div style={styles.iconWrapper}>
            <Store size={48} color="white" />
          </div>
          <h1 style={styles.title}>Postara</h1>
          <p style={styles.subtitle}>Sua vitrine nas redes sociais em menos de 1 minuto.</p>
        </div>

        <div style={styles.actions}>
          <button className="btn btn-primary" onClick={onComplete} style={{ marginBottom: 12 }}>
            <LogIn size={20} />
            Conectar Conta
          </button>
          <button className="btn btn-secondary" onClick={onComplete}>
            Testar Agora <ArrowRight size={18} />
          </button>
        </div>
        
        <p style={styles.footerText}>
          Tire uma foto, digite o preço. Nós fazemos o resto.
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column' as const,
    background: 'linear-gradient(135deg, var(--bg-color) 0%, var(--primary-light) 100%)',
    padding: '24px',
  },
  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    textAlign: 'center' as const,
    marginBottom: '64px',
  },
  iconWrapper: {
    backgroundColor: 'var(--primary)',
    width: '96px',
    height: '96px',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    margin: '0 auto 24px',
    boxShadow: 'var(--shadow-premium)',
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: 700,
    color: 'var(--text-main)',
    letterSpacing: '-0.02em',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '1.125rem',
    color: 'var(--text-muted)',
    maxWidth: '280px',
    margin: '0 auto',
    lineHeight: 1.4,
  },
  actions: {
    width: '100%',
    maxWidth: '320px',
    marginBottom: '32px',
  },
  footerText: {
    fontSize: '0.875rem',
    color: 'var(--text-muted)',
    textAlign: 'center' as const,
    fontWeight: 500,
  }
};

export default Onboarding;
