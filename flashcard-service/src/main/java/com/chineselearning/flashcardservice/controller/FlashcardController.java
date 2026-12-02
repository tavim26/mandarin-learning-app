package com.chineselearning.flashcardservice.controller;

import com.chineselearning.flashcardservice.dto.CreateFlashcardRequest;
import com.chineselearning.flashcardservice.dto.CreateFlashcardSetRequest;
import com.chineselearning.flashcardservice.dto.FlashcardDto;
import com.chineselearning.flashcardservice.dto.FlashcardProgressDto;
import com.chineselearning.flashcardservice.dto.FlashcardReviewDto;
import com.chineselearning.flashcardservice.dto.FlashcardSetDto;
import com.chineselearning.flashcardservice.dto.FlashcardSetStatsDto;
import com.chineselearning.flashcardservice.dto.ReviewResultDto;
import com.chineselearning.flashcardservice.dto.SubmitReviewRequest;
import com.chineselearning.flashcardservice.dto.TotalDueStatsDto;
import com.chineselearning.flashcardservice.dto.UpdateFlashcardRequest;
import com.chineselearning.flashcardservice.dto.UpdateFlashcardSetRequest;
import com.chineselearning.flashcardservice.security.CurrentUser;
import com.chineselearning.flashcardservice.service.FlashcardSetService;
import com.chineselearning.flashcardservice.service.ReviewService;
import com.chineselearning.flashcardservice.service.StudyStatsService;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/flashcards")
@Tag(name = "Flashcard Service", description = "Flashcard sets, cards and SM-2 reviews")
public class FlashcardController {

    private final FlashcardSetService setService;
    private final StudyStatsService statsService;
    private final ReviewService reviewService;

    public FlashcardController(FlashcardSetService setService, StudyStatsService statsService, ReviewService reviewService) {
        this.setService = setService;
        this.statsService = statsService;
        this.reviewService = reviewService;
    }


    // ---------- sets ----------

    @PostMapping("/sets")
    public ResponseEntity<FlashcardSetDto> createSet(@Parameter(hidden = true) CurrentUser user,
                                                     @Valid @RequestBody CreateFlashcardSetRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(setService.createSet(user.id(), request));
    }

    @GetMapping("/sets/student/{studentId}")
    public List<FlashcardSetDto> getSetsByStudent(@Parameter(hidden = true) CurrentUser user,
                                                  @PathVariable Long studentId) {
        return setService.getSetsByStudent(user.id(), studentId);
    }

    @GetMapping("/sets/{setId}")
    public FlashcardSetDto getSet(@Parameter(hidden = true) CurrentUser user, @PathVariable Long setId) {
        return setService.getSet(user.id(), setId);
    }

    @PutMapping("/sets/{setId}")
    public FlashcardSetDto updateSet(@Parameter(hidden = true) CurrentUser user,
                                     @PathVariable Long setId,
                                     @Valid @RequestBody UpdateFlashcardSetRequest request) {
        return setService.updateSet(user.id(), setId, request);
    }

    @DeleteMapping("/sets/{setId}")
    public ResponseEntity<Void> deleteSet(@Parameter(hidden = true) CurrentUser user, @PathVariable Long setId) {
        setService.deleteSet(user.id(), setId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/sets/{setId}/stats")
    public FlashcardSetStatsDto getSetStats(@Parameter(hidden = true) CurrentUser user, @PathVariable Long setId) {
        return statsService.getSetStats(user.id(), setId);
    }



    // ---------- cards ----------

    @PostMapping("/cards")
    public ResponseEntity<FlashcardDto> createCard(@Parameter(hidden = true) CurrentUser user,
                                                   @Valid @RequestBody CreateFlashcardRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(setService.createCard(user.id(), request));
    }

    @GetMapping("/sets/{setId}/cards")
    public List<FlashcardDto> getCardsBySet(@Parameter(hidden = true) CurrentUser user, @PathVariable Long setId) {
        return setService.getCardsBySet(user.id(), setId);
    }

    @GetMapping("/cards/{flashcardId}")
    public FlashcardDto getCard(@Parameter(hidden = true) CurrentUser user, @PathVariable Long flashcardId) {
        return setService.getCard(user.id(), flashcardId);
    }

    @PutMapping("/cards/{flashcardId}")
    public FlashcardDto updateCard(@Parameter(hidden = true) CurrentUser user,
                                   @PathVariable Long flashcardId,
                                   @Valid @RequestBody UpdateFlashcardRequest request) {
        return setService.updateCard(user.id(), flashcardId, request);
    }

    @DeleteMapping("/cards/{flashcardId}")
    public ResponseEntity<Void> deleteCard(@Parameter(hidden = true) CurrentUser user, @PathVariable Long flashcardId) {
        setService.deleteCard(user.id(), flashcardId);
        return ResponseEntity.noContent().build();
    }



    // ---------- reviews (SM-2) ----------

    @PostMapping("/reviews")
    public ResponseEntity<ReviewResultDto> submitReview(@Parameter(hidden = true) CurrentUser user,
                                                        @Valid @RequestBody SubmitReviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reviewService.submitReview(user.id(), request));
    }

    @GetMapping("/reviews/due/all")
    public TotalDueStatsDto getTotalDueStats(@Parameter(hidden = true) CurrentUser user) {
        return statsService.getTotalDueStats(user.id());
    }

    @GetMapping("/reviews/due/{studentId}")
    public List<FlashcardProgressDto> getDueFlashcards(@Parameter(hidden = true) CurrentUser user,
                                                       @PathVariable Long studentId,
                                                       @RequestParam Long setId) {
        return reviewService.getDueFlashcards(user.id(), studentId, setId);
    }

    @GetMapping("/reviews/history/{studentId}/{flashcardId}")
    public List<FlashcardReviewDto> getReviewHistory(@Parameter(hidden = true) CurrentUser user,
                                                     @PathVariable Long studentId,
                                                     @PathVariable Long flashcardId) {
        return reviewService.getReviewHistory(user.id(), studentId, flashcardId);
    }

    @GetMapping("/reviews/progress/{studentId}/{flashcardId}")
    public FlashcardProgressDto getProgress(@Parameter(hidden = true) CurrentUser user,
                                            @PathVariable Long studentId,
                                            @PathVariable Long flashcardId) {
        return reviewService.getProgress(user.id(), studentId, flashcardId);
    }
}