export interface Source {
  title: string;
  url: string;
}

export interface NewsItem {
  id: string;
  title: string;
  category: 'product_launch' | 'executive_update' | 'industry_report' | 'licensing_update';
  summary: string;
  date: string;
  impact: 'high' | 'medium' | 'low';
  tags: string[];
  sources: Source[];
  analysis?: string;
  licensing?: string;
}

export interface ExecutiveDigest {
  latestBriefing: string;
  keyTakeaways: string[];
  timeline: { event: string; date: string; description: string }[];
  sources: Source[];
  generatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  sources?: Source[];
}
