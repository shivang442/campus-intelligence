package com.campus.intelligence.service;

import com.campus.intelligence.entity.Complaint;
import com.campus.intelligence.entity.ComplaintStatus;
import com.campus.intelligence.repository.ComplaintRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Duplicate Complaint Detection Engine
 *
 * Algorithm: Jaccard Similarity on normalized token sets
 *
 * Steps:
 *   1. Normalize text (lowercase, remove punctuation, stop words)
 *   2. Tokenize into word sets
 *   3. Compute Jaccard: |A ∩ B| / |A ∪ B|
 *   4. Flag if similarity > threshold (0.45)
 *
 * This is NOT automatic merging. Admin reviews and approves.
 *
 * Future: Replace with Python NLP service (sentence embeddings, cosine similarity).
 */
@Service
public class DuplicateDetectionService {

    private static final Logger log = LoggerFactory.getLogger(DuplicateDetectionService.class);
    private static final double SIMILARITY_THRESHOLD = 0.45;

    @Autowired private ComplaintRepository complaintRepository;

    private static final Set<String> STOP_WORDS = Set.of(
        "the","a","an","is","was","are","were","in","on","at","to","for",
        "of","and","or","with","not","this","that","it","have","has","had",
        "can","could","would","should","do","does","did","be","been","being",
        "i","my","we","our","they","their","you","your","he","she","its"
    );

    /**
     * Check if the new complaint is a potential duplicate of any active complaint.
     * Called after complaint creation.
     */
    public void detectAndFlagDuplicates(Complaint newComplaint) {
        List<Complaint> activeComplaints = complaintRepository.findActiveComplaintsExcluding(newComplaint.getId());

        String newText = normalizeText(newComplaint.getTitle() + " " + newComplaint.getDescription());
        Set<String> newTokens = tokenize(newText);

        double highestSimilarity = 0.0;
        Long mostSimilarId = null;

        for (Complaint existing : activeComplaints) {
            String existingText = normalizeText(existing.getTitle() + " " + existing.getDescription());
            Set<String> existingTokens = tokenize(existingText);

            double similarity = jaccardSimilarity(newTokens, existingTokens);

            if (similarity > highestSimilarity) {
                highestSimilarity = similarity;
                mostSimilarId = existing.getId();
            }
        }

        if (highestSimilarity >= SIMILARITY_THRESHOLD) {
            newComplaint.setDuplicateFlagged(true);
            newComplaint.setDuplicateSimilarityScore(Math.round(highestSimilarity * 10000.0) / 100.0); // as percent
            newComplaint.setDuplicateOfId(mostSimilarId);
            complaintRepository.save(newComplaint);
            log.info("Complaint #{} flagged as potential duplicate of #{} (similarity: {}%)",
                    newComplaint.getId(), mostSimilarId, Math.round(highestSimilarity * 100));
        }
    }

    private double jaccardSimilarity(Set<String> a, Set<String> b) {
        if (a.isEmpty() && b.isEmpty()) return 0.0;
        Set<String> intersection = new HashSet<>(a);
        intersection.retainAll(b);
        Set<String> union = new HashSet<>(a);
        union.addAll(b);
        return union.isEmpty() ? 0.0 : (double) intersection.size() / union.size();
    }

    private String normalizeText(String text) {
        return text.toLowerCase()
                   .replaceAll("[^a-z0-9\\s]", " ")
                   .replaceAll("\\s+", " ")
                   .trim();
    }

    private Set<String> tokenize(String text) {
        return Arrays.stream(text.split("\\s+"))
                .filter(w -> w.length() > 2 && !STOP_WORDS.contains(w))
                .collect(Collectors.toSet());
    }
}
