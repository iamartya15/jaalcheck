
from main import extract_features, score_url


def test_official_bank_scores_low():
    assert score_url("https://www.onlinesbi.sbi")["probability"] < 0.5


def test_fake_kyc_scores_high():
    r = score_url("http://sbi-kyc-update-verify.xyz/login")
    assert r["probability"] > 0.8
    assert r["top_features"]


def test_ip_host_feature():
    assert extract_features("http://203.0.113.9/login")["is_ip_host"] == 1.0


def test_honest_model_label():
    assert "not trained ML" in score_url("https://example.com")["model"]
