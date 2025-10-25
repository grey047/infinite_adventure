import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { GameState, AdventureStep } from './types';
import { PROMPTS, SCHEMAS, IMAGE_STYLE_PROMPT } from './constants';
import Sidebar from './components/Sidebar';
import LoadingSpinner from './components/LoadingSpinner';

const translations = {
    en: {
        title: "Infinite Adventure Engine",
        subtitle: "An endless world shaped by your choices, powered by Gemini.",
        beginJourney: "Begin Your Journey",
        paintingScene: "Painting the scene...",
        error: "The story took an unexpected turn and could not continue. Please try another path or restart.",
        errorTitle: "An Error Occurred",
        errorInit: "Failed to initialize the AI. Please check your API key and refresh.",
        refreshButton: "Refresh Page",
        questTitle: "Current Quest",
        inventoryTitle: "Inventory",
        noQuestActive: "No quest active.",
        inventoryEmpty: "Your inventory is empty.",
    },
    zh: {
        title: "无限冒险引擎",
        subtitle: "一个由你的选择塑造的无尽世界，由 Gemini 提供支持。",
        beginJourney: "开始你的旅程",
        paintingScene: "正在绘制场景...",
        error: "故事发生了意想不到的转折，无法继续。请尝试另一条路径或重新开始。",
        errorTitle: "发生错误",
        errorInit: "初始化 AI 失败。请检查您的 API 密钥并刷新。",
        refreshButton: "刷新页面",
        questTitle: "当前任务",
        inventoryTitle: "物品栏",
        noQuestActive: "没有激活的任务。",
        inventoryEmpty: "你的物品栏是空的。",
    }
}

const App: React.FC = () => {
  const [language, setLanguage] = useState<'en' | 'zh'>('en');
  const [gameState, setGameState] = useState<GameState>(GameState.START_SCREEN);
  const [adventureStep, setAdventureStep] = useState<AdventureStep | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [storyText, setStoryText] = useState('');

  const chatRef = useRef<Chat | null>(null);
  const t = useMemo(() => translations[language], [language]);

  useEffect(() => {
    document.title = t.title;
  }, [t]);

  const handleLanguageChange = (lang: 'en' | 'zh') => {
    if (lang === language) return;
    setLanguage(lang);
    setGameState(GameState.START_SCREEN);
    setAdventureStep(null);
    setImageUrl('');
    setError(null);
    setStoryText('');
    chatRef.current = null;
  };

  const generateImage = async (prompt: string): Promise<string> => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const fullPrompt = `${IMAGE_STYLE_PROMPT} ${prompt}`;
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: fullPrompt,
        config: {
          numberOfImages: 1,
          aspectRatio: '16:9',
          outputMimeType: 'image/jpeg',
        },
      });

      if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
      }
      return '';
    } catch (e) {
      console.error("Image generation failed:", e);
      return 'https://picsum.photos/1280/720?grayscale';
    }
  };


  const getNextAdventureStep = async (prompt: string) => {
    if (!chatRef.current) {
      throw new Error("Chat not initialized");
    }

    setIsLoading(true);
    setError(null);
    setStoryText('');
    
    try {
      let fullResponseText = '';
      
      const responseStream = await chatRef.current.sendMessageStream({ message: prompt });
      for await (const chunk of responseStream) {
        const text = chunk.text;
        if(text){
            fullResponseText += text;
        }
      }
      
      const parsedJson = JSON.parse(fullResponseText);
      const newStep: AdventureStep = parsedJson as AdventureStep;

      const finalStoryText = newStep.story;
      setStoryText(finalStoryText);
      setAdventureStep(newStep);

      const newImageUrl = await generateImage(newStep.imagePrompt);
      setImageUrl(newImageUrl);

      setGameState(GameState.PLAYING);

    } catch (e: any) {
      console.error("Adventure step generation failed:", e);
      setError(t.error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartGame = useCallback(() => {
    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set.");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: PROMPTS[language].SYSTEM,
          responseMimeType: "application/json",
          responseSchema: SCHEMAS[language],
        },
      });
      chatRef.current = chat;
      getNextAdventureStep(PROMPTS[language].INITIAL);
    } catch (e: any) {
      console.error("Failed to initialize Gemini:", e);
      setError(t.errorInit);
      setGameState(GameState.ERROR);
    }
  }, [language, t.errorInit]);

  const handleChoice = useCallback((choice: string) => {
    if (isLoading) return;
    const prompt = `${PROMPTS[language].CHOICE_PREFIX}${choice}${PROMPTS[language].CHOICE_SUFFIX}`;
    getNextAdventureStep(prompt);
  }, [isLoading, language]);
  
  const renderContent = () => {
    switch (gameState) {
      case GameState.START_SCREEN:
        return (
          <div className="text-center">
            <h1 className="text-6xl font-fantasy text-yellow-300 mb-4 drop-shadow-lg">{t.title}</h1>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">{t.subtitle}</p>
            <button
              onClick={handleStartGame}
              className="bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-bold py-3 px-8 rounded-lg text-xl transition-transform duration-200 transform hover:scale-105 shadow-lg"
            >
              {t.beginJourney}
            </button>
          </div>
        );

      case GameState.PLAYING:
        if (!adventureStep) return null;
        return (
          <div className="flex flex-col md:flex-row gap-8 w-full max-w-7xl mx-auto p-4 md:p-8">
            <Sidebar 
                inventory={adventureStep.inventory} 
                quest={adventureStep.quest}
                questTitle={t.questTitle}
                inventoryTitle={t.inventoryTitle}
                noQuestText={t.noQuestActive}
                emptyInventoryText={t.inventoryEmpty}
            />
            <main className="w-full md:w-2/3 lg:w-3/4 flex flex-col gap-6">
              <div className="aspect-video bg-gray-800 rounded-lg overflow-hidden border-2 border-gray-700 shadow-2xl relative">
                {isLoading && !imageUrl ? (
                  <div className="w-full h-full flex items-center justify-center bg-gray-900">
                    <div className="text-center">
                        <LoadingSpinner className="w-12 h-12 mx-auto mb-2" />
                        <p>{t.paintingScene}</p>
                    </div>
                  </div>
                ) : (
                  <img src={imageUrl} alt={adventureStep.imagePrompt} className="w-full h-full object-cover transition-opacity duration-500" />
                )}
                 {isLoading && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><LoadingSpinner className="w-16 h-16"/></div>}
              </div>

              <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700 min-h-[100px]">
                {isLoading && !storyText ? (
                    <div className="space-y-2 animate-pulse">
                        <div className="h-4 bg-gray-700 rounded w-full"></div>
                        <div className="h-4 bg-gray-700 rounded w-5/6"></div>
                        <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                    </div>
                ) : (
                    <p className="text-gray-200 text-xl leading-relaxed font-fantasy tracking-wide">
                        {storyText}
                    </p>
                )}
              </div>
              
              {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</p>}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {adventureStep.choices.map((choice, index) => (
                  <button
                    key={index}
                    onClick={() => handleChoice(choice)}
                    disabled={isLoading}
                    className="bg-gray-700 hover:bg-yellow-600 border border-gray-600 hover:border-yellow-500 text-gray-200 font-semibold py-4 px-4 rounded-lg transition duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1 disabled:transform-none"
                  >
                    {choice}
                  </button>
                ))}
              </div>
            </main>
          </div>
        );
      
      case GameState.ERROR:
        return (
            <div className="text-center text-red-400 p-8 bg-red-900/30 rounded-lg">
                <h2 className="text-3xl font-bold mb-4">{t.errorTitle}</h2>
                <p className="text-lg">{error}</p>
                <button onClick={() => window.location.reload()} className="mt-6 bg-yellow-500 text-gray-900 font-bold py-2 px-6 rounded">
                    {t.refreshButton}
                </button>
            </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center p-4 relative" style={{
        backgroundImage: 'radial-gradient(circle at top right, rgba(31, 41, 55, 0.5), transparent), radial-gradient(circle at bottom left, rgba(110, 2, 6, 0.3), transparent)',
    }}>
        <div className="absolute top-4 right-4 bg-gray-800/50 rounded-lg p-1 border border-gray-700">
            <button onClick={() => handleLanguageChange('en')} className={`px-3 py-1 rounded-md text-sm ${language === 'en' ? 'bg-yellow-500 text-gray-900' : 'text-gray-300 hover:bg-gray-700'}`}>EN</button>
            <button onClick={() => handleLanguageChange('zh')} className={`px-3 py-1 rounded-md text-sm ${language === 'zh' ? 'bg-yellow-500 text-gray-900' : 'text-gray-300 hover:bg-gray-700'}`}>中文</button>
        </div>
      {renderContent()}
    </div>
  );
};

export default App;
