// src/services/meta.ts

// Helper temporário para criar um link público da imagem (Requisito do Instagram API)
async function uploadImageTemporary(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  
  try {
    const response = await fetch('https://tmpfiles.org/api/v1/upload', {
      method: 'POST',
      body: formData,
    });
    const data = await response.json();
    if (data.status === 'success') {
      // tmpfiles retorna a url da página. Para imagem direta precisamos adicionar o /dl/
      return data.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
    }
    throw new Error('Falha ao gerar link público da imagem');
  } catch (error) {
    console.error(error);
    throw new Error('Erro no servidor de imagens temporário.');
  }
}

// 1. Obter a Página do Facebook vinculada
async function getFacebookPage(accessToken: string) {
  const response = await fetch(`https://graph.facebook.com/v19.0/me/accounts?access_token=${accessToken}`);
  const data = await response.json();
  if (data.data && data.data.length > 0) {
    // Retorna a primeira página que o usuário administra
    return data.data[0];
  }
  throw new Error('Nenhuma Página do Facebook encontrada para este usuário.');
}

// 2. Obter a Conta do Instagram Profissional vinculada à Página
async function getInstagramAccount(pageId: string, pageAccessToken: string) {
  const response = await fetch(`https://graph.facebook.com/v19.0/${pageId}?fields=instagram_business_account&access_token=${pageAccessToken}`);
  const data = await response.json();
  if (data.instagram_business_account) {
    return data.instagram_business_account.id;
  }
  throw new Error('Nenhuma conta do Instagram Profissional vinculada a esta Página.');
}

// 3. Postar no Facebook
export async function postToFacebookAPI(accessToken: string, caption: string, photoFile: File) {
  const page = await getFacebookPage(accessToken);
  
  const formData = new FormData();
  formData.append('source', photoFile);
  formData.append('message', caption);
  formData.append('access_token', page.access_token);

  const response = await fetch(`https://graph.facebook.com/v19.0/${page.id}/photos`, {
    method: 'POST',
    body: formData
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data;
}

// 4. Postar no Instagram
export async function postToInstagramAPI(accessToken: string, caption: string, photoFile: File) {
  const page = await getFacebookPage(accessToken);
  const igAccountId = await getInstagramAccount(page.id, page.access_token);
  
  const imageUrl = await uploadImageTemporary(photoFile);

  // Passo 1: Criar o contêiner de mídia no Instagram
  const createMediaRes = await fetch(`https://graph.facebook.com/v19.0/${igAccountId}/media?image_url=${encodeURIComponent(imageUrl)}&caption=${encodeURIComponent(caption)}&access_token=${accessToken}`, {
    method: 'POST'
  });
  const mediaData = await createMediaRes.json();
  if (mediaData.error) throw new Error(mediaData.error.message);

  const creationId = mediaData.id;

  // Passo 2: Publicar o contêiner de mídia criado
  const publishRes = await fetch(`https://graph.facebook.com/v19.0/${igAccountId}/media_publish?creation_id=${creationId}&access_token=${accessToken}`, {
    method: 'POST'
  });
  
  const publishData = await publishRes.json();
  if (publishData.error) throw new Error(publishData.error.message);
  return publishData;
}
