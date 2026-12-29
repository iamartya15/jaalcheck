
"""JaalCheck feature scorer.

Transparent, hand-weighted feature scorer over URL structure. This is NOT a
trained ML model and does not claim to be: no training data or GPU exists yet.
The upgrade path (gradient boosting / DistilBERT exported to ONNX behind this
same /score contract) is documented in docs/DECISIONS.md.
"""
import math
import os
import re
from urllib.parse import urlparse

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="JaalCheck feature scorer", version="1.0.0")

BRAND_TOKENS = ["sbi", "hdfc", "icici", "axis", "kotak", "paytm", "phonepe",
                "amazon", "flipkart", "irctc", "uidai", "aadhaar", "epfo"]
SKETCHY_TLDS = {"xyz", "top", "click", "zip", "buzz", "tk", "ml", "ga", "cf",
                "gq", "icu", "online", "site", "work", "today", "club"}
OFFICIAL_SUFFIXES = ["sbi.co.in", "onlinesbi.sbi", "hdfcbank.com", "icicibank.com",
                     "axisbank.com", "kotak.com", "paytm.com", "phonepe.com",
                     "amazon.in", "flipkart.com", "irctc.co.in", "uidai.gov.in",
                     "google.com", "microsoft.com", "apple.com", "whatsapp.com"]
KEYWORDS = ["kyc", "verify", "login", "otp", "blocked", "suspended", "prize",
            "lottery", "cashback", "refund", "claim", "update", "secure"]


class ScoreRequest(BaseModel):
    url: str = Field(min_length=1, max_length=2048)


def extract_features(url: str) -> dict[str, float]:
    raw = url.strip()
    parsed = urlparse(raw if "://" in raw else "https://" + raw)
    host = (parsed.hostname or "").lower()
    labels = host.split(".") if host else []
    path = (parsed.path + "?" + parsed.query).lower()
    return {
        "is_ip_host": 1.0 if re.fullmatch(r"\d{1,3}(\.\d{1,3}){3}", host) else 0.0,
        "punycode": 1.0 if "xn--" in host else 0.0,
        "sketchy_tld": 1.0 if labels and labels[-1] in SKETCHY_TLDS else 0.0,
        "brand_token_in_host": 1.0 if (any(t in host for t in BRAND_TOKENS)
            and not any(host == d or host.endswith("." + d) for d in OFFICIAL_SUFFIXES)) else 0.0,
        "hyphens": min(host.count("-"), 5) / 5,
        "subdomains": min(max(len(labels) - 2, 0), 4) / 4,
        "url_length": min(len(raw), 200) / 200,
        "digits_in_host": min(sum(c.isdigit() for c in host), 6) / 6,
        "keyword_hits": min(sum(k in path or k in host for k in KEYWORDS), 4) / 4,
        "no_https": 1.0 if parsed.scheme == "http" else 0.0,
        "has_port": 1.0 if parsed.port else 0.0,
        "at_sign": 1.0 if ("://" in raw and "@" in raw.split("/")[2]) else 0.0,
    }


# Hand-set weights, documented and inspectable. Positive = more scam-like.
WEIGHTS = {
    "is_ip_host": 1.6, "punycode": 1.4, "sketchy_tld": 1.1,
    "brand_token_in_host": 1.2, "hyphens": 0.7, "subdomains": 0.8,
    "url_length": 0.6, "digits_in_host": 0.5, "keyword_hits": 1.3,
    "no_https": 0.7, "has_port": 0.6, "at_sign": 1.4,
}
BIAS = -1.9


def score_url(url: str) -> dict:
    feats = extract_features(url)
    z = BIAS + sum(WEIGHTS[k] * v for k, v in feats.items())
    prob = 1 / (1 + math.exp(-z))
    contrib = sorted(((WEIGHTS[k] * v, k) for k, v in feats.items() if v > 0), reverse=True)
    return {
        "probability": round(prob, 4),
        "top_features": [k for _, k in contrib[:3]],
        "features": feats,
        "model": "transparent-feature-scorer-v1 (not trained ML)",
    }


@app.get("/health")
def health():
    return {"ok": True, "model": "transparent-feature-scorer-v1"}


@app.post("/score")
def score(req: ScoreRequest, authorization: str | None = Header(default=None)):
    token = os.environ.get("ML_SERVICE_TOKEN")
    if token and authorization != f"Bearer {token}":
        raise HTTPException(status_code=401, detail="unauthorized")
    return score_url(req.url)
