import { KWAMI_IDS } from './localKnowledgeIds';

const modules = import.meta.glob('./MiraFriendsKnowledge__*.json', {
  eager: true,
  import: 'default'
}) as Record<string, any>;

function read(name: string): any {
  return modules[`./${name}`] ?? null;
}

const strip = (value: string) => value.toLocaleLowerCase('pt-BR')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\W+/).filter(x => x.length > 2);

export function getLocalKwamis() {
  return KWAMI_IDS.map(id => ({
    id,
    profile: read(`MiraFriendsKnowledge__Kwamis__${id}__profile.json`) || { id, name: id },
    personality: read(`MiraFriendsKnowledge__Kwamis__${id}__personality.json`) || {},
    knowledge: read(`MiraFriendsKnowledge__Kwamis__${id}__knowledge.json`) || [],
    questions: read(`MiraFriendsKnowledge__Kwamis__${id}__questions.json`)?.questions || [],
    examples: read(`MiraFriendsKnowledge__Kwamis__${id}__dialogue_examples.json`) || []
  }));
}

function commonKnowledge() {
  const shared = read('MiraFriendsKnowledge__Shared__knowledge.json');
  return Array.isArray(shared) ? shared : [];
}

export function getLocalMiraxQuestions() {
  const q = read('MiraFriendsKnowledge__Mirax__Questions__questions.json');
  return { questions: q?.questions || [], categories: q?.categories || [] };
}

export function answerLocalPreset(agent: 'kwami'|'mirax', agentId: string|undefined, questionId: string) {
  const kwami = agent === 'kwami' ? getLocalKwamis().find(x => x.id === agentId) : null;
  const miraxQuestions = getLocalMiraxQuestions().questions;
  const questions = agent === 'mirax' ? miraxQuestions : kwami?.questions || [];
  const question = questions.find((q: any) => q.id === questionId);
  if (!question) throw new Error('Pergunta predefinida não encontrada na base local.');
  const miraxKnowledge = read('MiraFriendsKnowledge__Mirax__Knowledge__knowledge.json');
  const facts = agent === 'mirax'
    ? [...(Array.isArray(miraxKnowledge) ? miraxKnowledge : []), ...commonKnowledge()]
    : [...(kwami?.knowledge || []), ...commonKnowledge()];
  const refs = new Set(question.knowledge_refs || []);
  const chosen = facts.filter((f: any) => refs.has(f.id) || [...refs].some(r => f.id?.startsWith(r)));
  const personality = agent === 'mirax'
    ? read('MiraFriendsKnowledge__Mirax__Personality__profile.json')
    : kwami?.personality;
  const fallback = personality?.fallback_when_unknown || 'Não encontrei informações suficientes para responder com segurança.';
  return {
    agent, agentId: agentId || 'mirax', question,
    response: chosen.map((f: any) => f.content).filter(Boolean).join('\n\n') || fallback,
    sources: chosen.flatMap((f: any) => f.sources || f.source_ids || []),
    confidence: chosen.map((f: any) => f.confidence).filter(Boolean),
    personality: personality?.conversation_style?.summary || personality?.canonical_personality_summary || ''
  };
}

export function answerLocalKwamiChat(agentId: string, text: string) {
  const kwami = getLocalKwamis().find(x => x.id === agentId);
  if (!kwami) throw new Error('Kwami não encontrado na base local.');
  const terms = strip(text);
  const facts = [...kwami.knowledge, ...commonKnowledge()];
  const ranked = facts.map((fact: any) => ({
    fact,
    score: terms.reduce((score, term) => score + (`${fact.title} ${fact.content} ${fact.category}`
      .toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(term) ? 1 : 0), 0)
  })).filter((x: any) => x.score > 0).sort((a: any, b: any) => b.score - a.score).slice(0, 3);
  const response = ranked.map((x: any) => x.fact.content).filter(Boolean).join('\n\n')
    || kwami.personality?.fallback_when_unknown
    || 'Ainda não encontrei uma informação confirmada sobre isso. Prefiro não inventar.';
  return { response, sources: ranked.flatMap((x: any) => x.fact.sources || []), confidence: ranked[0]?.fact.confidence || 'não determinado' };
}

export function searchLocalKnowledge(text: string, limit = 8) {
  const terms = strip(text);
  const kwamis = getLocalKwamis();
  const mirax = read('MiraFriendsKnowledge__Mirax__Knowledge__knowledge.json');
  const facts = [
    ...commonKnowledge(),
    ...(Array.isArray(mirax) ? mirax : []),
    ...kwamis.flatMap(w => w.knowledge.map((f: any) => ({ ...f, kwamiId: w.id, kwamiName: w.profile.name })))
  ];
  return facts.map((fact: any) => ({
    ...fact,
    score: terms.reduce((score, term) => score + (`${fact.title} ${fact.content} ${fact.category}`
      .toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(term) ? 1 : 0), 0)
  })).filter((x: any) => x.score > 0).sort((a: any, b: any) => b.score - a.score).slice(0, limit);
}
