package com.aska.consumer.function;

import com.aska.consumer.dto.AnalysisTaskMessage;
import com.aska.consumer.service.IAnalysisProcessor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.function.Consumer;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class AnalysisTaskFunction {

    private final IAnalysisProcessor processor;

    @Bean
    public Consumer<AnalysisTaskMessage> analysisTask(){
        return processor::process;
    }
}
