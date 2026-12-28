package com.aska.consumer.service.impl;

import com.aska.consumer.dto.AnalysisResultMessage;
import com.aska.consumer.dto.AnalysisTaskMessage;
import com.aska.consumer.dto.LlmAnalysisResult;
import com.aska.consumer.dto.Review;
import com.aska.consumer.enums.AnalysisStatus;
import com.aska.consumer.llm.ReviewAnalyzer;
import com.aska.consumer.parser.IReviewsParser;
import com.aska.consumer.service.IAnalysisProcessor;
import io.micrometer.core.instrument.MeterRegistry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AnalysisProcessor implements IAnalysisProcessor {
    private final RabbitTemplate rabbitTemplate;
    private final ReviewAnalyzer analyzer;
    private final MeterRegistry meterRegistry;

    @Value("${app.rabbit.result-routing-key}")
    private String resultRoutingKey;
    @Value("${app.rabbit.exchange}")
    private String exchange;

    private final IReviewsParser parser;

    @Override
    public void process(AnalysisTaskMessage task){
        Long id = task.analysisId();
        log.info("Получена задача {}", task);
        send(AnalysisResultMessage.started(id));
        try{
            List<Review> reviews = parser.fetchReviews(task.url());
            meterRegistry.counter("reviews.parsed").increment(reviews.size());
            if(reviews.isEmpty()){
                send(AnalysisResultMessage.noData(id));
                log.info("Анализ {}: отзывов нет, статус NO_DATA", id);
                return;
            }
            LlmAnalysisResult llm = analyzer.analyze(reviews);
            send(buildResult(id,reviews, llm));
            log.info("Анализ {}: завершён успешно, результат отправлен", id);
        }catch (Exception ex){
            log.error("Анализ {} не удался", id, ex);
            send(AnalysisResultMessage.failed(id,ex.getMessage()));
        }
    }

    private void send(AnalysisResultMessage message){
        rabbitTemplate.convertAndSend(exchange,resultRoutingKey, message);
    }

    private AnalysisResultMessage buildResult(Long id, List<Review> reviews, LlmAnalysisResult llm){

        double average = reviews.stream().mapToInt(Review::rating).average().orElse(0);

        Map<Integer, Integer> ratingCounts = new LinkedHashMap<>();

        for (int rating = 1; rating <= 5; rating++){
            ratingCounts.put(rating,0);
        }

        for (Review review : reviews){
            ratingCounts.merge(review.rating(), 1, Integer::sum);
        }

        List<AnalysisResultMessage.RatingDto> ratingDistribution = ratingCounts.entrySet().stream()
                .map(entry -> new AnalysisResultMessage.RatingDto(entry.getKey(), entry.getValue())).toList();


        List<AnalysisResultMessage.AspectDto> aspects = llm.aspects().stream()
                .map(aspect -> new AnalysisResultMessage.AspectDto(aspect.name(),aspect.category(),
                        aspect.mentionCount(), aspect.positiveMentions(), aspect.negativeMentions())).toList();

        return new AnalysisResultMessage(id,AnalysisStatus.COMPLETED,reviews.size(),
                Math.round(average * 100)/100.0, llm.positiveReviews(), llm.neutralReviews(),llm.negativeReviews(),
                llm.summary(), llm.recommendations(), null, ratingDistribution, aspects);
    }
}
