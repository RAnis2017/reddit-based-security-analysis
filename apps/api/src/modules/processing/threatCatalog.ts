export const threatCatalog = [
  {
    category: "phishing campaign",
    keywords: ["phishing", "smishing", "fake login", "credential harvesting", "spoofed page"],
    severityBase: 68
  },
  {
    category: "account compromise",
    keywords: ["account hacked", "account compromised", "hijacked", "takeover", "unauthorized login"],
    severityBase: 74
  },
  {
    category: "credential theft or abuse",
    keywords: ["stealer", "password dump", "credential stuffing", "credentials leaked", "token theft"],
    severityBase: 76
  },
  {
    category: "ransomware or extortion",
    keywords: ["ransomware", "extortion", "encrypted files", "double extortion", "data leak"],
    severityBase: 88
  },
  {
    category: "malware observation",
    keywords: ["malware", "trojan", "infostealer", "rat", "loader", "backdoor"],
    severityBase: 72
  },
  {
    category: "exploit discussion",
    keywords: ["exploit", "zero-day", "poc", "weaponized", "shell access"],
    severityBase: 78
  },
  {
    category: "vulnerability weaponization",
    keywords: ["cve-", "patched", "unpatched", "remote code execution", "privilege escalation"],
    severityBase: 80
  },
  {
    category: "banking or payment fraud",
    keywords: ["bank scam", "payment fraud", "fake payment", "carding", "bank phishing"],
    severityBase: 75
  },
  {
    category: "telecom or SMS scam",
    keywords: ["sms scam", "sim swap", "otp scam", "telecom", "carrier spoof"],
    severityBase: 71
  },
  {
    category: "crypto theft or wallet compromise",
    keywords: ["wallet drained", "seed phrase", "crypto scam", "wallet compromise", "token drain"],
    severityBase: 79
  },
  {
    category: "impersonation campaign",
    keywords: ["impersonating", "spoofing", "fake support", "brand impersonation", "lookalike domain"],
    severityBase: 69
  }
] as const;

export const cyberContextTerms = [
  "threat",
  "attack",
  "breach",
  "compromise",
  "malicious",
  "vulnerability",
  "exploit",
  "phishing",
  "malware",
  "ransomware",
  "credential",
  "scam",
  "fraud",
  "spoof",
  "botnet",
  "payload"
] as const;

export const sectorKeywords = {
  "banking and financial services": ["bank", "payment", "card", "finance", "wallet", "fintech"],
  "telecom and ISP": ["telecom", "carrier", "isp", "sim", "sms", "otp"],
  "public sector and regulators": ["ministry", "government", "regulator", "emirates id", "visa"],
  "aviation and airports": ["airport", "airline", "aviation"],
  "logistics and delivery": ["delivery", "courier", "customs", "shipment"],
  "e-commerce and retail": ["marketplace", "seller", "retail", "checkout"],
  "healthcare": ["hospital", "clinic", "patient"],
  "crypto and fintech": ["crypto", "exchange", "wallet", "stablecoin"]
} as const;

export const uaeSignals = [
  "uae",
  "united arab emirates",
  "dubai",
  "abu dhabi",
  "sharjah",
  "ajman",
  "ras al khaimah",
  "fujairah",
  "umm al quwain",
  "aed",
  ".ae",
  "emirates id",
  "dubizzle",
  "etisalat",
  "du telecom",
  "careem",
  "talabat"
];

export const uaeOrganizations = [
  "etisalat",
  "du telecom",
  "adcb",
  "emirates nbd",
  "fab",
  "careem",
  "talabat",
  "dubizzle",
  "emirates id"
];
