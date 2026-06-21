const prefixes = [
  '超级', '迷你', '数字', '智能', '未来', '绿色', '黑色', '白色',
  '金色', '银色', '梦幻', '魔法', '科技', '艺术', '自然', '城市',
  '乡村', '太空', '海洋', '森林', '山地', '草原', '沙漠', '极地',
  '复古', '现代', '古典', '前卫', '浪漫', '神秘', '活力', '宁静',
  '温暖', '冰冷', '柔软', '坚硬', '轻盈', '沉重', '快速', '缓慢',
];

const suffixes = [
  '世界', '空间', '时代', '革命', '浪潮', '风暴', '之光', '之旅',
  '梦想', '奇迹', '传说', '神话', '故事', '记忆', '未来', '过去',
  '能量', '力量', '速度', '智慧', '创意', '灵感', '设计', '艺术',
  '科技', '工程', '生命', '自然', '环境', '生态', '文化', '文明',
  '社区', '网络', '系统', '模式', '方法', '方案', '策略', '计划',
];

const relatedWords: Record<string, string[]> = {
  '创意': ['灵感', '想象', '设计', '艺术', '创新', '头脑风暴', '发散思维'],
  '设计': ['UI', 'UX', '视觉', '交互', '产品', '品牌', '平面设计'],
  '科技': ['AI', '区块链', '云计算', '大数据', '物联网', '机器人', '虚拟现实'],
  '自然': ['森林', '海洋', '山脉', '河流', '天空', '大地', '生态'],
  '梦想': ['希望', '目标', '未来', '追求', '奋斗', '成长', '突破'],
  '学习': ['知识', '智慧', '成长', '进步', '探索', '研究', '教育'],
  '工作': ['效率', '团队', '项目', '目标', '成果', '职业', '发展'],
  '生活': ['健康', '快乐', '家庭', '朋友', '爱好', '旅行', '美食'],
};

function generateRandomWord(baseWord: string): string {
  const usePrefix = Math.random() > 0.5;
  const useSuffix = Math.random() > 0.5;
  
  let result = baseWord;
  
  if (usePrefix) {
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    result = prefix + result;
  }
  
  if (useSuffix) {
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    result = result + suffix;
  }
  
  if (!usePrefix && !useSuffix) {
    const alternatives = [
      baseWord + '化',
      baseWord + '性',
      baseWord + '感',
      '新' + baseWord,
      '微' + baseWord,
      baseWord + '家',
      baseWord + '师',
      baseWord + '控',
    ];
    result = alternatives[Math.floor(Math.random() * alternatives.length)];
  }
  
  return result;
}

export function generateAssociatedWords(word: string, count: number = 6): string[] {
  const results: string[] = [];
  const usedWords = new Set<string>();
  usedWords.add(word);
  
  const related = relatedWords[word] || [];
  for (const w of related) {
    if (results.length >= count) break;
    if (!usedWords.has(w)) {
      results.push(w);
      usedWords.add(w);
    }
  }
  
  while (results.length < count) {
    const newWord = generateRandomWord(word);
    if (!usedWords.has(newWord)) {
      results.push(newWord);
      usedWords.add(newWord);
    }
  }
  
  return results.slice(0, count);
}

export function getChildCount(level: number): number {
  const baseCount = 6;
  const variation = Math.floor(Math.random() * 3) - 1;
  return Math.max(4, Math.min(8, baseCount + variation - Math.floor(level / 2)));
}
