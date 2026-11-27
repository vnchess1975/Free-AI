#ifndef FAST_SCORER_HPP
#define FAST_SCORER_HPP

#include <string>
#include <vector>

namespace free_ai {

struct CandidateMatch {
    std::string intent_id;
    double score;
};

class FastScorer {
public:
    FastScorer();
    double overlap_score(const std::string& query, const std::vector<std::string>& keywords) const;
    CandidateMatch best_candidate(const std::string& query,
                                  const std::vector<std::pair<std::string, std::vector<std::string>>>& table) const;
};

} // namespace free_ai

#endif
