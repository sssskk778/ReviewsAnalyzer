package com.aska.core.function;

import com.aska.core.dto.AnalysisResultMessage;
import com.aska.core.service.IAnalysisResultService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.function.Consumer;

@Configuration
@RequiredArgsConstructor
public class AnalysisResultFunction {

    private final IAnalysisResultService analysisResultService;

    @Bean
    public Consumer<AnalysisResultMessage> analysisResult(){
        return analysisResultService::apply;
    }
}

