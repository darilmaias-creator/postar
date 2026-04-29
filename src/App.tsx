import { useState, useEffect } from 'react';
import Onboarding from './components/Onboarding';
import Upload from './components/Upload';
import PostSetup from './components/PostSetup';
import { gerarLegenda } from './services/gemini';
import { postToFacebookAPI, postToInstagramAPI } from './services/meta';
import './index.css';

export type AppState = 'onboarding' | 'upload' | 'setup' | 'selection' | 'preview';

function App() {
  const [appState, setAppState] = useState<AppState>('onboarding');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [postData, setPostData] = useState<{ price: string; name?: string } | null>(null);
  const [caption, setCaption] = useState<string>('');
  const [captionOptions, setCaptionOptions] = useState<string[]>([]);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  
  // Novos estados para a Integração Meta
  const [postToInstagram, setPostToInstagram] = useState<boolean>(true);
  const [postToFacebook, setPostToFacebook] = useState<boolean>(true);
  const [fbAccessToken, setFbAccessToken] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);

  // Inicializa o SDK do Facebook assim que o app carrega
  useEffect(() => {
    (window as any).fbAsyncInit = function() {
      (window as any).FB.init({
        appId      : import.meta.env.VITE_FACEBOOK_APP_ID,
        cookie     : true,
        xfbml      : true,
        version    : 'v19.0'
      });
      
      // Verifica se o usuário já havia logado antes
      (window as any).FB.getLoginStatus(function(response: any) {
        if (response.status === 'connected') {
          setFbAccessToken(response.authResponse.accessToken);
        }
      });
    };

    (function(d, s, id){
       var js, fjs = d.getElementsByTagName(s)[0];
       if (d.getElementById(id)) {return;}
       js = d.createElement(s) as HTMLScriptElement; js.id = id;
       js.src = "https://connect.facebook.net/pt_BR/sdk.js";
       if (fjs && fjs.parentNode) fjs.parentNode.insertBefore(js, fjs);
    }(document, 'script', 'facebook-jssdk'));
  }, []);

  const handlePhotoSelected = (file: File) => {
    setPhotoFile(file);
    setAppState('setup');
  };

  const handleGenerate = async (data: { price: string; name?: string }) => {
    setPostData(data);
    setAppState('selection');
    setIsGenerating(true);
    setCaptionOptions([]);
    setHashtags([]);
    
    if (photoFile) {
      const result = await gerarLegenda(data.name, data.price, photoFile);
      setCaptionOptions(result.opcoes || []);
      setHashtags(result.hashtags || []);
    }
    setIsGenerating(false);
  };

  const handlePublish = async () => {
    if (!postToInstagram && !postToFacebook) {
      alert("Selecione pelo menos uma rede social para publicar!");
      return;
    }

    if (!fbAccessToken) {
      // Inicia fluxo de Login do Facebook se não tiver token
      (window as any).FB.login(function(response: any) {
        if (response.authResponse) {
          setFbAccessToken(response.authResponse.accessToken);
          alert("Conectado com sucesso! Clique em Publicar Novamente.");
        } else {
          alert("Login cancelado ou não autorizado.");
        }
      }, {scope: 'instagram_basic,instagram_content_publish,pages_show_list,pages_read_engagement,pages_manage_posts'});
      return;
    }

    setIsPublishing(true);
    try {
      const finalCaption = `${caption}\n\n${hashtags.join(' ')}`;
      
      if (postToFacebook && photoFile) {
        await postToFacebookAPI(fbAccessToken, finalCaption, photoFile);
      }
      
      if (postToInstagram && photoFile) {
        await postToInstagramAPI(fbAccessToken, finalCaption, photoFile);
      }
      
      alert("Post publicado com sucesso nas redes sociais!");
    } catch (error: any) {
      console.error(error);
      alert(`Erro ao publicar: ${error.message}`);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="app-container">
      {appState === 'onboarding' && <Onboarding onComplete={() => setAppState('upload')} />}
      
      {appState === 'upload' && <Upload onPhotoSelected={handlePhotoSelected} />}
      
      {appState === 'setup' && photoFile && (
        <PostSetup 
          photoFile={photoFile} 
          onBack={() => setAppState('upload')}
          onGenerate={handleGenerate}
        />
      )}

      {appState === 'selection' && (
        <div className="animate-fade-in" style={{ padding: 24, textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ marginBottom: 8 }}>Escolha sua Legenda</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>A IA criou 3 opções baseadas no seu produto. Qual você prefere?</p>

          {isGenerating ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: 16, animation: 'spin 2s linear infinite' }}>✨</div>
              <p>Mágica acontecendo... Criando legendas incríveis!</p>
            </div>
          ) : (
            <div style={{ flex: 1, overflowY: 'auto', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {captionOptions.map((opt, idx) => (
                <div 
                  key={idx}
                  onClick={() => {
                    setCaption(opt);
                    setAppState('preview');
                  }}
                  style={{ 
                    padding: 16, 
                    backgroundColor: 'white', 
                    borderRadius: 16, 
                    boxShadow: 'var(--shadow-sm)',
                    cursor: 'pointer',
                    border: '2px solid transparent',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                  onMouseOut={(e) => e.currentTarget.style.borderColor = 'transparent'}
                >
                  <p style={{ fontSize: '0.9rem', marginBottom: 8, fontWeight: 'bold', color: 'var(--primary)' }}>✨ Opção {idx + 1}</p>
                  <p style={{ whiteSpace: 'pre-wrap', fontSize: '1rem', color: 'var(--text)' }}>{opt}</p>
                </div>
              ))}
            </div>
          )}
          
          {!isGenerating && (
             <button className="btn btn-secondary" style={{ marginTop: 24 }} onClick={() => setAppState('setup')}>
               Voltar e editar dados
             </button>
          )}
        </div>
      )}
      
      {appState === 'preview' && postData && photoFile && (
        <div className="animate-fade-in" style={{ padding: 24, textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          <h2 style={{ marginBottom: 8 }}>Post Gerado! 🎉</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Ainda não integramos a IA, mas aqui está um preview dinâmico com seus dados!</p>
          
          <div style={{ backgroundColor: 'white', borderRadius: '16px', boxShadow: 'var(--shadow-md)', marginBottom: 24, overflow: 'hidden', textAlign: 'left' }}>
            <img src={URL.createObjectURL(photoFile)} alt="Produto" style={{ width: '100%', height: '250px', objectFit: 'cover' }} />
            
            <div style={{ padding: 16 }}>
              <p style={{ fontSize: '1.125rem', marginBottom: 8 }}>
                ✨ <strong>{postData.name || 'Produto Especial'}</strong>
              </p>
              <p style={{ marginBottom: 12, color: 'var(--text-muted)', whiteSpace: 'pre-wrap' }}>
                {caption}
              </p>
              <p style={{ fontSize: '1.25rem' }}>
                🔥 Por apenas: <strong>R$ {postData.price}</strong>
              </p>
              <p style={{ color: 'var(--primary)', marginTop: 12, fontSize: '0.875rem' }}>
                {hashtags.length > 0 ? hashtags.join(' ') : `#SeuNegócio #${postData.name ? postData.name.replace(/\s+/g, '') : 'Produto'} #Promoção`}
              </p>
            </div>
          </div>
          
          {/* Nova Área de Seleção de Redes Sociais */}
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: 16, marginBottom: 24, boxShadow: 'var(--shadow-sm)', textAlign: 'left' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>Onde deseja publicar?</h3>
            
            <label style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                checked={postToInstagram} 
                onChange={(e) => setPostToInstagram(e.target.checked)} 
                style={{ width: 20, height: 20, accentColor: 'var(--primary)' }}
              />
              <span style={{ fontSize: '1rem', fontWeight: 500 }}>Instagram (Feed)</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                checked={postToFacebook} 
                onChange={(e) => setPostToFacebook(e.target.checked)} 
                style={{ width: 20, height: 20, accentColor: 'var(--primary)' }}
              />
              <span style={{ fontSize: '1rem', fontWeight: 500 }}>Página do Facebook</span>
            </label>
          </div>

          <div style={{ marginTop: 'auto' }}>
            <button 
              className="btn btn-primary" 
              onClick={handlePublish} 
              disabled={isPublishing || (!postToInstagram && !postToFacebook)}
              style={{ marginBottom: 12, opacity: (!postToInstagram && !postToFacebook) ? 0.5 : 1 }}
            >
              {isPublishing ? 'Publicando...' : (fbAccessToken ? 'Publicar Agora' : 'Conectar Facebook para Publicar')}
            </button>
            <button className="btn btn-secondary" onClick={() => {
              setPhotoFile(null);
              setPostData(null);
              setAppState('upload');
            }}>
              Fazer Novo Post
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
