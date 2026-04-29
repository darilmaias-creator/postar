import { GoogleGenerativeAI } from '@google/generative-ai';

// Acessa a chave que você colocou no arquivo .env.local
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

// Verifica se a chave foi definida para evitar erros que quebrem o app
if (!apiKey) {
  console.warn("Chave da API do Gemini não encontrada. Verifique o arquivo .env.local");
}

const genAI = new GoogleGenerativeAI(apiKey || 'chave-temporaria-para-nao-quebrar');

// Helper para converter o arquivo de imagem para o formato que o Gemini aceita
async function fileToGenerativePart(file: File) {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  
  return {
    inlineData: { 
      data: await base64EncodedDataPromise, 
      mimeType: file.type 
    },
  };
}

export async function gerarLegenda(productName: string = '', price: string, photoFile: File) {
  const model = genAI.getGenerativeModel({
    model: "gemini-flash-latest",
    generationConfig: {
      responseMimeType: "application/json",
    }
  });

  const imagePart = await fileToGenerativePart(photoFile);

  const prompt = `Atue como um especialista em marketing digital para redes sociais.
Analise a imagem deste produto que o usuário enviou. 
Você deve criar 3 opções diferentes de legendas curtas, envolventes e com emojis para o Instagram vendendo o produto que está na imagem.
O usuário informou o seguinte nome/descrição extra: ${productName || 'um produto surpresa'}
Preço de venda: R$ ${price}

A legenda deve descrever os atrativos visuais do produto mostrado na foto e combinar com os dados fornecidos.

Retorne um objeto JSON contendo exatamente esta estrutura:
{
  "opcoes": [
    "string com a primeira opção de legenda incentivando engajamento",
    "string com a segunda opção de legenda mais direta e focada em vendas",
    "string com a terceira opção de legenda mais criativa/humorada"
  ],
  "hashtags": ["#HashtagRelevante1", "#HashtagRelevante2", "#HashtagRelevante3"]
}

Atenção: retorne APENAS o JSON válido. O texto não deve conter aspas não escapadas ou formatação markdown de blocos de código. As hashtags devem ser estritamente relevantes ao que você vê na imagem.`;

  try {
    const result = await model.generateContent([prompt, imagePart]);
    let jsonText = result.response.text();

    // Remove possíveis blocos de formatação markdown que a IA possa enviar por engano
    jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    return JSON.parse(jsonText);
  } catch (error: any) {
    console.error("Erro ao gerar legenda com Gemini:", error);
    return {
      opcoes: [`Ops, erro técnico: ${error?.message || 'Falha desconhecida'}. Verifique se a variável VITE_GEMINI_API_KEY está correta.`],
      hashtags: ["#ErroTecnico"]
    };
  }
}
