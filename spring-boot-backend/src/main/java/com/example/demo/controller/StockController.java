package com.example.demo.controller;

import com.example.demo.service.StockAnalysisService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stocks")
public class StockController {

    private final StockAnalysisService stockAnalysisService;

    public StockController(StockAnalysisService stockAnalysisService) {
        this.stockAnalysisService = stockAnalysisService;
    }

    @GetMapping
    public List<Map<String, Object>> listStocks(@RequestParam(required = false) String q) {
        return stockAnalysisService.search(q);
    }

    @GetMapping("/{symbol}")
    public Map<String, Object> getStock(@PathVariable String symbol) {
        return stockAnalysisService.findBySymbol(symbol)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Stock not found"));
    }

    @GetMapping("/{symbol}/history")
    public List<Map<String, Object>> getHistory(
            @PathVariable String symbol,
            @RequestParam(defaultValue = "90") int days
    ) {
        return stockAnalysisService.history(symbol, days)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Stock not found"));
    }

    @GetMapping("/{symbol}/analysis")
    public Map<String, Object> getAnalysis(@PathVariable String symbol) {
        return stockAnalysisService.analyze(symbol)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Stock not found"));
    }
}
