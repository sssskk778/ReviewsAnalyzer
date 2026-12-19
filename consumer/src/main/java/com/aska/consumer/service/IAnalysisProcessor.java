package com.aska.consumer.service;

import com.aska.consumer.dto.AnalysisTaskMessage;

public interface IAnalysisProcessor {

    void process(AnalysisTaskMessage task);

}
