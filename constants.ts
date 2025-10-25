import { Type } from "@google/genai";

export const IMAGE_STYLE_PROMPT = "Epic fantasy oil painting, highly detailed, dramatic lighting, in the style of D&D concept art. ";

const ADVENTURE_STEP_SCHEMA_EN = {
  type: Type.OBJECT,
  properties: {
    story: {
      type: Type.STRING,
      description: "A single, descriptive paragraph of story narration for the current scene. Should be engaging and set the scene clearly.",
    },
    imagePrompt: {
      type: Type.STRING,
      description: "A concise, visually descriptive phrase for an image generator based on the story. Example: 'A lone knight facing a giant dragon in a cavern.'",
    },
    choices: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "An array of exactly 3 distinct, actionable choices for the player.",
    },
    inventory: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "An updated list of the player's inventory items. Add or remove items logically based on the story.",
    },
    quest: {
      type: Type.STRING,
      description: "A brief description of the player's current main objective. This should be updated as the story progresses.",
    },
  },
  required: ["story", "imagePrompt", "choices", "inventory", "quest"],
};

const ADVENTURE_STEP_SCHEMA_ZH = {
  type: Type.OBJECT,
  properties: {
    story: {
      type: Type.STRING,
      description: "一个关于当前场景的、描述性的故事段落。应该引人入胜并清晰地设定场景。",
    },
    imagePrompt: {
      type: Type.STRING,
      description: "根据故事为图片生成器生成的简洁、视觉描述性的短语。例如：‘一个孤单的骑士在洞穴中面对一条巨龙。’",
    },
    choices: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "一个包含恰好3个不同的、可操作的玩家选项的数组。",
    },
    inventory: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "玩家物品栏的更新列表。根据故事情节逻辑地添加或移除物品。",
    },
    quest: {
      type: Type.STRING,
      description: "玩家当前主要目标的简要描述。这应该随着故事的进展而更新。",
    },
  },
  required: ["story", "imagePrompt", "choices", "inventory", "quest"],
};


export const PROMPTS = {
    en: {
        SYSTEM: `You are a master storyteller for an infinite text-based adventure game. The user will make a choice, and you will continue the story. You must keep the story engaging and coherent. Your responses must guide the user through a fantasy world. ALWAYS respond with a valid JSON object that adheres to the provided schema. The JSON object must contain the story, an image prompt, choices, the updated inventory, and the current quest.`,
        INITIAL: "Start a new fantasy adventure. The hero wakes up in a mysterious, ancient forest with no memory of how they got there. Their initial quest is to 'Find a way out of the forest'. Their inventory is empty.",
        CHOICE_PREFIX: `My choice is: "`,
        CHOICE_SUFFIX: `". Continue the story.`,
    },
    zh: {
        SYSTEM: `你是一个无限文字冒险游戏的大师级故事讲述者。用户会做出选择，然后你会继续这个故事。你必须保持故事的吸引力和连贯性。你的回答必须引导用户穿越一个奇幻世界。务必始终以符合所提供 schema 的有效 JSON 对象进行响应。该 JSON 对象必须包含故事、图片提示、选项、更新后的物品栏和当前任务。`,
        INITIAL: "开始一场新的奇幻冒险。英雄在一个神秘的古老森林中醒来，不记得自己是如何到达那里的。他的初始任务是“找到离开森林的路”。他的物品栏是空的。",
        CHOICE_PREFIX: `我的选择是：“`,
        CHOICE_SUFFIX: `”。请继续故事。`,
    }
}

export const SCHEMAS = {
    en: ADVENTURE_STEP_SCHEMA_EN,
    zh: ADVENTURE_STEP_SCHEMA_ZH,
}
