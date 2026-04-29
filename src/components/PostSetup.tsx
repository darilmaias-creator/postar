import React, { useState } from 'react';
import { Sparkles, ArrowLeft } from 'lucide-react';
import '../index.css';

interface PostSetupProps {
  photoFile: File;
  onBack: () => void;
  onGenerate: (data: { price: string; name?: string }) => void;
}

const PostSetup: React.FC<PostSetupProps> = ({ photoFile, onBack, onGenerate }) => {
  const [price, setPrice] = useState('');
  const [name, setName] = useState('');
  const [photoUrl] = useState(() => URL.createObjectURL(photoFile));

  const handleGenerate = () => {
    if (!price) return;
    onGenerate({ price, name });
  };

  return (
    <div className="post-setup-container animate-fade-in" style={styles.container}>
      <header style={styles.header}>
        <button className="btn-icon" onClick={onBack} style={styles.backBtn}>
          <ArrowLeft size={24} color="var(--text-main)" />
        </button>
        <h2 style={styles.headerTitle}>Detalhes do Produto</h2>
        <div style={{ width: 24 }}></div> {/* Spacer */}
      </header>

      <main style={styles.main}>
        <div style={styles.imagePreviewContainer}>
          <img src={photoUrl} alt="Preview" style={styles.imagePreview} />
        </div>

        <div style={styles.formContainer}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Qual o preço? *</label>
            <div style={styles.priceInputWrapper}>
              <span style={styles.currencySymbol}>R$</span>
              <input 
                type="number" 
                placeholder="0,00" 
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                style={styles.priceInput}
                autoFocus
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>O que é isso? <span style={styles.optional}>(Opcional)</span></label>
            <input 
              type="text" 
              placeholder="Ex: Pão Francês fresquinho" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={styles.textInput}
            />
            <p style={styles.helperText}>Deixe em branco e a IA tentará adivinhar!</p>
          </div>
        </div>
      </main>

      <footer style={styles.footer}>
        <button 
          className="btn btn-primary" 
          onClick={handleGenerate}
          disabled={!price}
          style={{ opacity: price ? 1 : 0.6 }}
        >
          <Sparkles size={20} />
          Gerar Post Mágico
        </button>
      </footer>
    </div>
  );
};

const styles = {
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column' as const,
    backgroundColor: 'var(--bg-color)',
  },
  header: {
    padding: '16px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderBottom: '1px solid var(--border-color)',
  },
  backBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
    margin: '-8px',
  },
  headerTitle: {
    fontSize: '1.125rem',
    fontWeight: 600,
  },
  main: {
    flex: 1,
    padding: '24px',
    display: 'flex',
    flexDirection: 'column' as const,
    overflowY: 'auto' as const,
  },
  imagePreviewContainer: {
    width: '100%',
    height: '200px',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    marginBottom: '32px',
    backgroundColor: 'var(--border-color)',
    boxShadow: 'var(--shadow-md)',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    objectFit: 'cover' as const,
  },
  formContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '24px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: 'var(--text-main)',
  },
  optional: {
    fontWeight: 400,
    color: 'var(--text-muted)',
  },
  priceInputWrapper: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'white',
    border: '2px solid var(--primary-light)',
    borderRadius: 'var(--radius-md)',
    padding: '12px 16px',
    transition: 'border-color 0.2s',
  },
  currencySymbol: {
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'var(--text-muted)',
    marginRight: '8px',
  },
  priceInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'var(--text-main)',
    backgroundColor: 'transparent',
  },
  textInput: {
    width: '100%',
    padding: '16px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-color)',
    fontSize: '1rem',
    outline: 'none',
  },
  helperText: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: '4px',
  },
  footer: {
    padding: '24px',
    backgroundColor: 'white',
    borderTop: '1px solid var(--border-color)',
  }
};

export default PostSetup;
