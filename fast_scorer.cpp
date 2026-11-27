#include "fast_scorer.hpp"
#include <algorithm>
#include <cctype>
#include <sstream>

namespace free_ai {

namespace {
std::string normalize_ascii(const std::string& input) {
    std::string out;
    out.reserve(input.size());
    for (unsigned char ch : input) {
        if (std::isalnum(ch) || std::isspace(ch)) {
            out.push_back(static_cast<char>(std::tolower(ch)));
        } else {
            out.push_back(' ');
        }
    }
    return out;
}

std::vector<std::string> split_tokens(const std::string& text) {
    std::istringstream iss(normalize_ascii(text));
    std::vector<std::string> tokens;
    std::string tok;
    while (iss >> tok) {
        tokens.push_back(tok);
    }
    return tokens;
}
} // namespace

FastScorer::FastScorer() {}

double FastScorer::overlap_score(const std::string& query, const std::vector<std::string>& keywords) const {
    std::string norm_q = normalize_ascii(query);
    if (norm_q.empty() || keywords.empty()) return 0.0;

    auto q_tokens = split_tokens(norm_q);
    int hits = 0;
    for (const auto& kw : keywords) {
        std::string norm_kw = normalize_ascii(kw);
        if (!norm_kw.empty() && norm_q.find(norm_kw) != std::string::npos) {
            hits += 2;
            continue;
        }
        for (const auto& qt : q_tokens) {
            if (!norm_kw.empty() && norm_kw.find(qt) != std::string::npos && qt.size() >= 2) {
                hits += 1;
                break;
            }
        }
    }
    return static_cast<double>(hits) / static_cast<double>(keywords.size() * 2);
}

CandidateMatch FastScorer::best_candidate(
    const std::string& query,
    const std::vector<std::pair<std::string, std::vector<std::string>>>& table) const {
    CandidateMatch best{"unknown", 0.0};
    for (const auto& entry : table) {
        double s = overlap_score(query, entry.second);
        if (s > best.score) {
            best.intent_id = entry.first;
            best.score = s;
        }
    }
    return best;
}

} // namespace free_ai
