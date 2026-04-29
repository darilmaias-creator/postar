import React, { useRef, useState } from 'react';
import { Camera, Image as ImageIcon } from 'lucide-react';
import '../index.css';

interface UploadProps {
  onPhotoSelected: (file: File) => void;
}

const Upload: React.FC<UploadProps> = ({ onPhotoSelected }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onPhotoSelected(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onPhotoSelected(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="upload-container animate-fade-in" style={styles.container}>
      <header style={styles.header}>
        <div style={styles.profileCircle}>PD</div>
        <h2 style={styles.greeting}>Olá, Padaria Doce</h2>
      </header>

      <main style={styles.main}>
        <h1 style={styles.title}>O que vamos postar hoje?</h1>
        
        <div 
          style={{
            ...styles.uploadArea,
            ...(dragActive ? styles.uploadAreaActive : {})
          }}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div style={styles.uploadIconWrapper}>
            <Camera size={40} color="var(--primary)" />
          </div>
          <h3 style={styles.uploadTitle}>Tirar Foto</h3>
          <p style={styles.uploadSubtitle}>Ou toque para escolher da galeria</p>
          
          <input 
            type="file" 
            accept="image/*" 
            capture="environment"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>

        <button 
          className="btn btn-secondary glass-panel" 
          style={styles.galleryBtn}
          onClick={() => fileInputRef.current?.click()}
        >
          <ImageIcon size={20} color="var(--secondary)" />
          Escolher da Galeria
        </button>
      </main>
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
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'white',
  },
  profileCircle: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: 'var(--primary-light)',
    color: 'var(--primary)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontWeight: 600,
    fontSize: '0.875rem',
  },
  greeting: {
    fontSize: '1rem',
    fontWeight: 600,
    color: 'var(--text-main)',
  },
  main: {
    flex: 1,
    padding: '32px 24px',
    display: 'flex',
    flexDirection: 'column' as const,
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 700,
    marginBottom: '24px',
    color: 'var(--text-main)',
  },
  uploadArea: {
    flex: 1,
    border: '2px dashed var(--primary)',
    borderRadius: 'var(--radius-lg)',
    backgroundColor: 'var(--primary-light)',
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    minHeight: '300px',
    marginBottom: '16px',
    opacity: 0.8,
  },
  uploadAreaActive: {
    opacity: 1,
    transform: 'scale(0.98)',
    backgroundColor: 'var(--primary)',
  },
  uploadIconWrapper: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: 'white',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: '16px',
    boxShadow: 'var(--shadow-md)',
  },
  uploadTitle: {
    fontSize: '1.25rem',
    fontWeight: 600,
    color: 'var(--primary)',
    marginBottom: '8px',
  },
  uploadSubtitle: {
    fontSize: '0.875rem',
    color: 'var(--text-muted)',
  },
  galleryBtn: {
    padding: '16px',
    borderRadius: 'var(--radius-md)',
  }
};

export default Upload;
