import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI('AIzaSyClRaK0UBJs-2Q5fPZxcyukmyVc6SYXRyo');
const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash" });

async function test() {
  try {
    const result = await model.generateContent("hello");
    console.log(result.response.text());
  } catch (e) {
    console.error(e);
  }
}
test();
